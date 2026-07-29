import Navbar from './Navbar.jsx';
import Flash from './Flash.jsx';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Flash />
      <main className="max-w-[1400px] mx-auto px-6 md:px-10 pt-[110px] pb-16">{children}</main>
    </div>
  );
}
