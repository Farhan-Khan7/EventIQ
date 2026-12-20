import { useEffect, useState } from 'react';

function ThemeToggle() {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('eventiq-theme') === 'theme-crimson' ? 'theme-crimson' : 'theme-golden'
  ));

  useEffect(() => {
    document.documentElement.classList.remove('theme-golden', 'theme-crimson');
    document.documentElement.classList.add(theme);
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === 'theme-golden' ? 'theme-crimson' : 'theme-golden';
    document.documentElement.classList.remove('theme-golden', 'theme-crimson');
    document.documentElement.classList.add(nextTheme);
    localStorage.setItem('eventiq-theme', nextTheme);
    setTheme(nextTheme);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="secondary-button rounded-full px-4 py-2 text-sm font-medium"
      aria-label={`Switch to ${theme === 'theme-golden' ? 'Crimson Noir' : 'Golden Hour'} theme`}
    >
      {theme === 'theme-golden' ? 'Golden Hour' : 'Crimson Noir'}
    </button>
  );
}

export default ThemeToggle;
