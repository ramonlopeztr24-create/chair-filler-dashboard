import Sidebar from "./Sidebar";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream">
      <Sidebar />
      <main className="lg:ml-[264px] px-6 md:px-10 lg:px-16 py-10 lg:py-16 max-w-[1400px]">
        <div className="pl-14 lg:pl-0">
          {children}
        </div>
      </main>
    </div>
  );
}
