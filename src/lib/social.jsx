/**
 * Social profile helpers. Reads `social` from site.config.js and returns only
 * the profiles that have a URL, each with a label and icon.
 */
import React from 'react';
import { Linkedin, Github, Instagram } from 'lucide-react';
import site from '@site';

export const XIcon = (props) => (
  <svg {...props} viewBox="0 0 1200 1227" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1058.01 1148.81H895.408L569.165 687.854V687.828Z" fill="currentColor" />
  </svg>
);

const META = {
  linkedin: { label: 'LinkedIn', icon: Linkedin },
  github: { label: 'GitHub', icon: Github },
  x: { label: 'X (Twitter)', icon: XIcon },
  instagram: { label: 'Instagram', icon: Instagram },
};

export const socialLinks = Object.entries(site.social || {})
  .filter(([key, href]) => href && META[key])
  .map(([key, href]) => ({ key, href, ...META[key] }));
