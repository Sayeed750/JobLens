const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SKILL_CATALOG = [
  { name: 'JavaScript', variants: ['javascript', 'js'] },
  { name: 'TypeScript', variants: ['typescript', 'ts'] },
  { name: 'React', variants: ['react'] },
  { name: 'Redux', variants: ['redux'] },
  { name: 'Node.js', variants: ['node.js', 'nodejs', 'node js', 'node'] },
  { name: 'Express.js', variants: ['express.js', 'expressjs', 'express'] },
  { name: 'Vite', variants: ['vite'] },
  { name: 'Tailwind CSS', variants: ['tailwind css', 'tailwindcss', 'tailwind'] },
  { name: 'HTML', variants: ['html', 'html5'] },
  { name: 'CSS', variants: ['css', 'css3'] },
  { name: 'Sass', variants: ['sass', 'scss'] },
  { name: 'Webpack', variants: ['webpack'] },
  { name: 'Babel', variants: ['babel'] },
  { name: 'Python', variants: ['python'] },
  { name: 'Django', variants: ['django'] },
  { name: 'Flask', variants: ['flask'] },
  { name: 'Java', variants: ['java'] },
  { name: 'C++', variants: ['c++'] },
  { name: 'C#', variants: ['c#', 'c sharp'] },
  { name: 'Go', variants: ['golang', 'go'] },
  { name: 'Rust', variants: ['rust'] },
  { name: 'SQL', variants: ['sql'] },
  { name: 'PostgreSQL', variants: ['postgresql', 'postgres'] },
  { name: 'MySQL', variants: ['mysql'] },
  { name: 'MongoDB', variants: ['mongodb', 'mongo db', 'mongo'] },
  { name: 'Redis', variants: ['redis'] },
  { name: 'GraphQL', variants: ['graphql'] },
  { name: 'REST APIs', variants: ['rest api', 'restful api', 'rest'] },
  { name: 'Git', variants: ['git'] },
  { name: 'GitHub', variants: ['github'] },
  { name: 'Docker', variants: ['docker'] },
  { name: 'Kubernetes', variants: ['kubernetes', 'k8s'] },
  { name: 'AWS', variants: ['aws', 'amazon web services'] },
  { name: 'Azure', variants: ['azure', 'microsoft azure'] },
  { name: 'GCP', variants: ['gcp', 'google cloud platform'] },
  { name: 'CI/CD', variants: ['ci/cd', 'cicd', 'continuous integration', 'continuous delivery'] },
  { name: 'Jest', variants: ['jest'] },
  { name: 'Testing Library', variants: ['testing library', '@testing-library'] },
  { name: 'Mocha', variants: ['mocha'] },
  { name: 'Chai', variants: ['chai'] },
  { name: 'Cypress', variants: ['cypress'] },
  { name: 'Playwright', variants: ['playwright'] },
  { name: 'Agile', variants: ['agile'] },
  { name: 'Scrum', variants: ['scrum'] },
  { name: 'Jira', variants: ['jira'] },
  { name: 'Figma', variants: ['figma'] },
  { name: 'Adobe XD', variants: ['adobe xd'] },
  { name: 'Photoshop', variants: ['photoshop'] }
];

const makeMatchers = (catalog) =>
  catalog.map((skill) => ({
    name: skill.name,
    regexes: skill.variants.map((variant) => new RegExp(`\\b${escapeRegExp(variant)}\\b`, 'i'))
  }));

const MATCHERS = makeMatchers(SKILL_CATALOG);

const detectSkills = (text) => {
  if (!text) {
    return [];
  }

  const detected = MATCHERS.filter((skill) => skill.regexes.some((regex) => regex.test(text)));

  return detected.map((item) => item.name).sort((a, b) => a.localeCompare(b));
};

module.exports = {
  detectSkills
};
