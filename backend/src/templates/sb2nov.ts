import type { ResumeContent } from "../schemas/resume-content.js";
import { renderSections } from "./classic-body.js";
import { contactParts, tex, visibleContent } from "./latex.js";
import { applyLayout, nameGapPt, type ResumeLayout } from "./layout.js";
import { sharedMacros } from "./macros.js";

// Denser layout in the style of sb2nov/resume (MIT): name left, contact details right.
export function renderSb2nov(input: ResumeContent, layout?: ResumeLayout) {
  const { basics, sections } = visibleContent(input);
  const contacts = contactParts(basics, layout?.links);
  const gap = nameGapPt(layout);
  return applyLayout(
    String.raw`\documentclass[a4paper,10pt]{article}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage[usenames,dvipsnames]{color}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{fontawesome5}
\usepackage{accsupp}
\usepackage{tabularx}

\pagestyle{empty}
\addtolength{\oddsidemargin}{-0.55in}
\addtolength{\evensidemargin}{-0.55in}
\addtolength{\textwidth}{1.1in}
\addtolength{\topmargin}{-.6in}
\addtolength{\textheight}{1.2in}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}
\setlist{itemsep=0pt, topsep=2pt}
\titleformat{\section}{\vspace{-6pt}\raggedright\large\bfseries}{}{0em}{}[\color{black}\titlerule \vspace{-6pt}]
${sharedMacros}
% The shared macros pull space back between roles, which assumes the default item spacing that this layout removes.
\renewcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.15in, label={}, itemsep=5pt]}
% Contacts sit beside the name as one line when they fit, exactly as before; a longer line (a full street
% address) wraps in the space the left column (as wide as the name or headline) leaves, so it never runs off the page.
\newlength\contactroom \newlength\contactleft \newsavebox\contactbox
\newcommand{\contactcell}[1]{\sbox\contactbox{#1}%
  \ifdim\wd\contactbox>\contactroom\parbox[t]{\contactroom}{\raggedleft #1}\else\usebox\contactbox\fi}
\begin{document}
\settowidth\contactroom{\textbf{\LARGE ${tex(basics.name)}}}\settowidth\contactleft{${basics.headline ? tex(basics.headline) : ""}}%
\ifdim\contactleft>\contactroom\setlength\contactroom{\contactleft}\fi
\setlength\contactroom{\dimexpr\textwidth-\contactroom-1.5em\relax}%
\begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
  \textbf{\LARGE ${tex(basics.name)}} & \contactcell{${contacts.slice(0, 2).join(" $|$ ")}} \\${gap ? `[${gap}pt]` : ""}
  ${basics.headline ? tex(basics.headline) : ""} & \contactcell{${contacts.slice(2).join(" $|$ ")}} \\
\end{tabular*}

${renderSections(sections)}
\end{document}
`,
    layout,
  );
}
