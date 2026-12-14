import Parser from "rss-parser";
import { FEEDS } from "./feeds";

// 피드 요청 타임아웃 (ms)
const FEED_TIMEOUT = 10000;
// 수집 대상 기간 (24시간)
const WINDOW_MS = 24 * 60 * 60 * 1000;
// 요약 최대 길이 (너무 긴 본문 방지)
const SUMMARY_MAX = 1000;

const parser = new Parser({
  timeout: FEED_TIMEOUT,
  headers: { "User-Agent": "Mozilla/5.0 (compatible; ai-news-collector)" },
  customFields: {
    item: [
      ["media:content", "mediaContent"],
      ["media:thumbnail", "mediaThumbnail"],
    ],
  },
});

// HTML 태그와 엔티티를 걷어내고 공백을 정리한다
function stripHtml(html) {
  return (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

// 항목에서 대표 이미지 URL을 찾는다 (없으면 null)
function extractImage(item) {
  const candidates = [
    item.enclosure?.type?.startsWith("image") ? item.enclosure.url : null,
    item.mediaContent?.$?.url,
    item.mediaThumbnail?.$?.url,
    // 본문 HTML의 첫 번째 img 태그
    (item["content:encoded"] ?? item.content ?? "").match(
      /<img[^>]+src=["']([^"']+)["']/i,
    )?.[1],
  ];
  const url = candidates.find((u) => typeof u === "string" && u.startsWith("http"));
  return url ? url.slice(0, 1000) : null;
}

// RSS 항목을 articles 테이블 형태로 바꾼다
function normalizeItem(item, feedName) {
  const link = item.link;
  const guid = item.guid ?? item.id ?? link;
  if (!guid || !link || !item.title) return null;

  const summary = stripHtml(item.contentSnippet ?? item.content ?? item.summary);
  return {
    guid: guid.slice(0, 500),
    originalTitle: stripHtml(item.title).slice(0, 500),
    originalSummary: summary ? summary.slice(0, SUMMARY_MAX) : null,
    sourceUrl: link.slice(0, 1000),
    sourceName: feedName,
    author: (item.creator ?? item.author)?.slice(0, 200) || null,
    imageUrl: extractImage(item),
    publishedAt: item.isoDate ? new Date(item.isoDate) : null,
  };
}

// 피드 하나를 가져와서 최근 24시간 기사만 돌려준다
async function fetchFeed(feed, since) {
  const result = await parser.parseURL(feed.url);
  return result.items
    .map((item) => normalizeItem(item, feed.name))
    .filter(
      // 발행일이 없으면 기간을 판단할 수 없으므로 제외한다
      (a) => a && a.publishedAt && !Number.isNaN(a.publishedAt) && a.publishedAt >= since,
    );
}

// 모든 피드를 병렬로 수집한다. 일부가 실패해도 나머지는 반환한다.
export async function fetchAllFeeds() {
  const since = new Date(Date.now() - WINDOW_MS);
  const settled = await Promise.allSettled(
    FEEDS.map((feed) => fetchFeed(feed, since)),
  );

  const articles = [];
  const failedFeeds = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") {
      articles.push(...r.value);
    } else {
      console.error(`RSS 수집 실패: ${FEEDS[i].name}`, r.reason);
      failedFeeds.push(FEEDS[i].name);
    }
  });

  return { articles, failedFeeds, total: FEEDS.length };
}
