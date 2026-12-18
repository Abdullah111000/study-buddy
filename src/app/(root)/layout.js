import Header from "@/components/root/Header";
import Footer from "@/components/root/Footer";

export const metadata = {
  title: "Study Buddy — Your Academic Task Manager",
  description: "Never miss a deadline again. Study Buddy helps students manage assignments, quizzes, projects and proposals with smart reminders.",
};

export default function FrontendLayout({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
