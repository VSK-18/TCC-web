// One place for the facts that appear in the nav, footer and contact page.
//
// The old site also listed "+91 98765 43210" (the standard Indian dummy number)
// and "302, Innovation Towers, Technology District", which isn't a real address.
// Add the real ones here (phone: '+91 …', address: '…') and they show up on the
// contact page and in the footer automatically.
export const site = {
  name: 'The Curious Creators',
  short: 'TCC',
  mantra: 'Be Curious.',
  email: 'info@thecuriouscreators.com',
  phone: '',
  address: '',
  city: 'Bengaluru, India',
  url: 'https://thecuriouscreators.com',
};

export const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'FTC Robotics', path: '/ftc' },
  { name: 'About', path: '/about' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Journal', path: '/blogs' },
  { name: 'Contact', path: '/contact' },
];
