import { Metadata } from "next";
import { SourceOfIncomeClient } from "./SourceOfIncomeClient";

export const metadata: Metadata = {
  title: "Source of Income | Sunset Group",
  description:
    "Understanding the ethical and halal revenue sources across Sunset Group's hotel hospitality, clinical healthcare, and eco-resort operations.",
};

export default function SourceOfIncomePage() {
  return <SourceOfIncomeClient />;
}

