import PillNav from "@/components/PillNav";
import ProjectsScene from "@/components/ProjectsScene";

export const metadata = {
  title: "Portfolio — Msquare Solutions",
  description: "Selected websites and landing pages built by Msquare Solutions.",
};

export default function PortfolioPage() {
  return (
    <>
      <ProjectsScene />
      <PillNav active="/portfolio" />
    </>
  );
}
