import {repositoryUrl} from '@/lib/onboardingPrompt';

import {GitHubIcon, StarIcon} from '../icons';

interface GitHubStarLinkProps {
  size?: 'regular' | 'large';
  emphasis?: 'primary' | 'secondary';
}

export function GitHubStarLink({size = 'regular', emphasis = 'secondary'}: GitHubStarLinkProps) {
  return (
    <a
      href={repositoryUrl}
      target="_blank"
      rel="noreferrer"
      className={`button button-${emphasis} github-star ${size === 'large' ? 'button-large' : ''}`}
      aria-label="Star PerfFlags on GitHub"
    >
      <GitHubIcon size={16} />
      <span>Star on GitHub</span>
      <span className="github-star-icon">
        <StarIcon size={14} />
      </span>
    </a>
  );
}
