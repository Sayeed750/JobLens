const { Job } = require('../models/Job');

const PRESEEDED_JOBS = [
  {
    title: 'Full Stack JavaScript Engineer',
    company: 'TechNova Labs',
    location: 'Remote (North America)',
    description:
      'Build and maintain end-to-end web features across our React frontend and Node.js APIs while collaborating with design and product stakeholders.',
    skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express.js', 'MongoDB'],
    url: 'https://example.com/jobs/full-stack-js-engineer',
    status: 'approved'
  },
  {
    title: 'Frontend React Developer',
    company: 'PixelCraft Studios',
    location: 'Austin, TX (Hybrid)',
    description:
      'Deliver accessible and performant UI components using React, Vite, and Tailwind CSS to support our design system and product roadmap.',
    skills: ['JavaScript', 'React', 'Vite', 'Tailwind CSS', 'HTML', 'CSS'],
    url: 'https://example.com/jobs/frontend-react-developer',
    status: 'approved'
  },
  {
    title: 'Backend Node.js Developer',
    company: 'AzureSky Solutions',
    location: 'Seattle, WA (On-site)',
    description:
      'Design scalable REST APIs, integrate with MongoDB persistence, and improve system observability for our SaaS analytics platform.',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Docker', 'AWS'],
    url: 'https://example.com/jobs/backend-nodejs-developer',
    status: 'approved'
  },
  {
    title: 'Data Engineer (Python/SQL)',
    company: 'Insight Analytics',
    location: 'Remote (US)',
    description:
      'Develop ETL pipelines, automate data quality checks, and collaborate with analysts to deliver reliable data marts.',
    skills: ['Python', 'SQL', 'PostgreSQL', 'AWS', 'Docker'],
    url: 'https://example.com/jobs/data-engineer',
    status: 'approved'
  },
  {
    title: 'QA Automation Engineer',
    company: 'QualityFirst Inc.',
    location: 'Denver, CO (Hybrid)',
    description:
      'Create automated test suites using Playwright and Jest, integrate them into CI/CD pipelines, and partner closely with product teams.',
    skills: ['JavaScript', 'TypeScript', 'Jest', 'Playwright', 'CI/CD', 'GitHub'],
    url: 'https://example.com/jobs/qa-automation-engineer',
    status: 'approved'
  },
  {
    title: 'Electrical Design Engineer',
    company: 'GridWorks Energy',
    location: 'Houston, TX (On-site)',
    description:
      'Design medium and high-voltage distribution systems, perform load studies, and support commissioning for industrial facilities.',
    skills: ['Electrical Engineering', 'Power Systems', 'AutoCAD', 'ETAP', 'Load Flow Analysis'],
    url: 'https://example.com/jobs/electrical-design-engineer',
    status: 'approved'
  },
  {
    title: 'Embedded Systems Engineer',
    company: 'Photonix Devices',
    location: 'San Diego, CA (Hybrid)',
    description:
      'Develop firmware for ARM-based microcontrollers, implement real-time communication protocols, and collaborate with hardware teams.',
    skills: ['C', 'C++', 'Embedded Systems', 'RTOS', 'SPI', 'I2C', 'Electronics'],
    url: 'https://example.com/jobs/embedded-systems-engineer',
    status: 'approved'
  },
  {
    title: 'Business Analyst (BBA Graduate)',
    company: 'Summit Consulting Group',
    location: 'Remote (USA)',
    description:
      'Gather business requirements, map current-state processes, and support delivery of data-driven recommendations for enterprise clients.',
    skills: ['Business Analysis', 'Process Mapping', 'Stakeholder Management', 'Excel', 'Power BI'],
    url: 'https://example.com/jobs/business-analyst-bba',
    status: 'approved'
  },
  {
    title: 'Operations Manager',
    company: 'EverGreen Logistics',
    location: 'Chicago, IL (Hybrid)',
    description:
      'Lead cross-functional teams, optimize supply chain KPIs, and implement Lean improvements across warehouse and transportation operations.',
    skills: ['Operations Management', 'Supply Chain', 'Lean Six Sigma', 'Forecasting', 'Team Leadership'],
    url: 'https://example.com/jobs/operations-manager',
    status: 'approved'
  },
  {
    title: 'Civil Project Engineer',
    company: 'UrbanBuild Partners',
    location: 'Atlanta, GA (On-site)',
    description:
      'Coordinate site development projects, prepare construction documents, and ensure regulatory compliance for municipal infrastructure upgrades.',
    skills: ['Civil Engineering', 'AutoCAD', 'Site Development', 'Project Coordination', 'Permitting'],
    url: 'https://example.com/jobs/civil-project-engineer',
    status: 'approved'
  },
  {
    title: 'Mechanical Maintenance Engineer',
    company: 'ForgeTech Manufacturing',
    location: 'Detroit, MI (On-site)',
    description:
      'Optimize preventive maintenance plans, troubleshoot rotating equipment, and drive reliability initiatives for automotive production lines.',
    skills: ['Mechanical Engineering', 'Root Cause Analysis', 'Reliability Engineering', 'CMMS', 'Lean Manufacturing'],
    url: 'https://example.com/jobs/mechanical-maintenance-engineer',
    status: 'approved'
  },
  {
    title: 'Renewable Energy Project Manager',
    company: 'SunWave Solutions',
    location: 'Remote (Global)',
    description:
      'Lead cross-border solar and wind deployments, manage EPC vendors, and oversee project schedules, budgets, and risk mitigation plans.',
    skills: ['Project Management', 'Renewable Energy', 'PMP', 'Risk Management', 'Stakeholder Communication'],
    url: 'https://example.com/jobs/renewable-energy-project-manager',
    status: 'approved'
  },
  {
    title: 'Chemical Process Engineer',
    company: 'EcoChem Industries',
    location: 'Portland, OR (Hybrid)',
    description:
      'Scale up sustainable chemical processes, run pilot plant experiments, and ensure compliance with safety and environmental regulations.',
    skills: ['Chemical Engineering', 'Process Optimization', 'HYSYS', 'P&ID', 'Safety Compliance'],
    url: 'https://example.com/jobs/chemical-process-engineer',
    status: 'approved'
  },
  {
    title: 'Digital Marketing Strategist',
    company: 'Wavefront Media',
    location: 'New York, NY (Hybrid)',
    description:
      'Craft multi-channel marketing campaigns, analyze performance metrics, and collaborate with creative teams to grow B2C engagement.',
    skills: ['Digital Marketing', 'SEO', 'Google Analytics', 'Content Strategy', 'Email Marketing'],
    url: 'https://example.com/jobs/digital-marketing-strategist',
    status: 'approved'
  },
  {
    title: 'Industrial Automation Specialist',
    company: 'RoboticsOne',
    location: 'Columbus, OH (On-site)',
    description:
      'Program PLCs, integrate industrial robots, and deliver automation upgrades that improve throughput for advanced manufacturing clients.',
    skills: ['PLC Programming', 'Robotics', 'SCADA', 'Electrical Engineering', 'Industrial Networks'],
    url: 'https://example.com/jobs/industrial-automation-specialist',
    status: 'approved'
  }
];

const seedJobs = async () => {
  await Promise.all(
    PRESEEDED_JOBS.map((job) => {
      // Avoid conflicting writes on the same path between $setOnInsert and $set
      const { status: _, ...rest } = job;
      return Job.updateOne(
        { title: job.title, company: job.company },
        {
          $setOnInsert: rest,
          $set: { status: 'approved' }
        },
        { upsert: true }
      );
    })
  );
};

module.exports = {
  seedJobs
};
