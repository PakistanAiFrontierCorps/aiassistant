import Scene from "@/components/Scene";
import ChatInterface from "@/components/ChatInterface";

export default function Home() {
  return (
    <main className="w-full h-screen overflow-hidden bg-black relative">
      <Scene />

      {/* Overlay UI */}
      <ChatInterface />
    </main>
  );
}
