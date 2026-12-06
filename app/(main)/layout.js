import Header from "@/components/layout/Header";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      {children}
    </div>
  );
}
