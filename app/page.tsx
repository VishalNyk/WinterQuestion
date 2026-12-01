import AnswerForm from "@/components/AnswerForm";
import { QUESTION } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="fade-in mx-auto flex min-h-screen w-full max-w-[640px] flex-col justify-center px-[24px] py-12">
      <AnswerForm question={QUESTION} />
    </main>
  );
}
