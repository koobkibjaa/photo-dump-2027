import { useState } from "react";
import { Editor } from "./components/Editor";
import { Receiver } from "./components/Receiver";
import { readSharedCard } from "./lib/shareLink";

export default function App() {
  const [{ card, photos, broken }] = useState(readSharedCard);
  return card ? <Receiver card={card} photoSet={photos} /> : <Editor brokenLink={broken} />;
}
