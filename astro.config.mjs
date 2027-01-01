import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://projectalexandria.github.io',
  base: '/',
  integrations: [
    starlight({
      title: 'Alexandria',
      description: 'Run Project Alexandria yourself: quickstart, Kubernetes deployment and reference.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/ProjectAlexandria' }],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      customCss: ['./src/styles/fonts.css', './src/styles/tokens.css', './src/styles/theme.css'],
      components: {
        Hero: './src/components/Hero.astro',
        PageTitle: './src/components/PageTitle.astro',
        Pagination: './src/components/Pagination.astro',
        Search: './src/components/Search.astro',
      },
      expressiveCode: {
        themes: ['github-dark-high-contrast', 'github-light-high-contrast'],
        styleOverrides: { borderRadius: '2px', frames: { frameBoxShadowCssValue: 'none' } },
      },
      sidebar: [
        { label: 'Start here', link: '/' },
        { label: 'Quickstart: docker-compose', link: '/quickstart/' },
        { label: 'Deploy on Kubernetes', link: '/kubernetes/' },
        { label: 'Your first analysis', link: '/first-analysis/' },
        {
          label: 'Understand it',
          collapsed: true,
          items: [
            { label: 'Architecture', link: '/understand/architecture/' },
            {
              label: 'Services',
              collapsed: true,
              items: [{ autogenerate: { directory: 'understand/services' } }],
            },
            { label: 'Configuration reference', link: '/understand/configuration/' },
          ],
        },
        {
          label: 'Operate',
          collapsed: true,
          items: [
            { label: 'Upgrades', link: '/operate/upgrade/' },
            { label: 'Troubleshooting', link: '/operate/troubleshooting/' },
            { label: 'Stop, reset, cleanup', link: '/operate/cleanup/' },
          ],
        },
        {
          label: 'Background',
          collapsed: true,
          items: [
            { label: 'Origin and motivation', link: '/background/origin/' },
            { label: 'Design background', link: '/background/design/' },
          ],
        },
        { label: 'Contribute', link: '/contribute/' },
      ],
    }),
  ],
});
