import { HugeiconsIcon } from "@hugeicons/react";
import { Globe02Icon } from "@hugeicons/core-free-icons";
import RepoLink from "./RepoLink";
import type { Project } from "../projects";

// A project's links side by side: a globe for its live site, then the GitHub logo. Renders nothing
// when it has neither. Clicks stop here so they don't also open or close the card underneath.
export default function ProjectLinks({ project: p, className = "" }: { project: Project; className?: string }) {
  if (!p.website && !p.github) return null;
  return (
    <span className={`project-links${className ? ` ${className}` : ""}`}>
      {p.website ? (
        <a
          className="repo-link"
          href={p.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${p.title} website`}
          title="Visit the site"
          onClick={(e) => e.stopPropagation()}
        >
          <HugeiconsIcon icon={Globe02Icon} size={19} strokeWidth={1.8} />
        </a>
      ) : null}
      {p.github ? <RepoLink href={p.github} title={p.title} /> : null}
    </span>
  );
}
