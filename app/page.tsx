import AnswerForm from "@/components/AnswerForm";
import SnowfallBackground from "@/components/SnowfallBackground";
import { QUESTION } from "@/lib/config";

export default function HomePage() {
  return (
    <>
      <SnowfallBackground />
      <main className="fade-in relative z-10 mx-auto flex min-h-screen w-full max-w-[640px] flex-col justify-center px-[24px] py-12">
        <AnswerForm question={QUESTION} />
      </main>
    </>
  );
}
