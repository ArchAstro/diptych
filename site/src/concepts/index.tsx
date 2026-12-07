import { useParams } from "react-router-dom";
import { SCENARIO_BY_ID } from "../lib/data";
import { useConceptTheme } from "./shared";
import { ConceptA } from "./ConceptA";
import { ConceptB } from "./ConceptB";
import { ConceptC } from "./ConceptC";
import "./shared.css";

export default function ConceptRoute() {
  const { letter = "a", id = "data-bulk-actions" } = useParams();
  useConceptTheme();
  const s = SCENARIO_BY_ID.get(id);
  if (!s) return <p style={{ padding: 24 }}>Unknown scenario “{id}”.</p>;
  if (letter === "b") return <ConceptB s={s} />;
  if (letter === "c") return <ConceptC s={s} />;
  return <ConceptA s={s} />;
}
