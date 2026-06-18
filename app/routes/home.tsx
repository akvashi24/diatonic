import type { Route } from "./+types/home";
import { PentatonicShapes } from "../components/PentatonicShapes";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Am Pentatonic — 5 Shapes" },
    { name: "description", content: "The five pentatonic scale shapes on guitar." },
  ];
}

export default function Home() {
  return <PentatonicShapes />;
}
