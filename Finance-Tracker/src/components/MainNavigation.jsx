import { NavLink, Form } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/expenses', label: 'Expenses' },
  { to: '/income', label: 'Income' },
  { to: '/budget', label: 'Budget' },
];

const activeStyle = ({ isActive }) => ({
  fontWeight: isActive ? 'bold' : 'normal',
});

export default function MainNavigation() {
  return (
    <header>
      <nav aria-label="Main">
        {links.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} style={activeStyle}>
            {label}
          </NavLink>
        ))}
      </nav>
      <Form action="/logout" method="post">
        <button type="submit">Log out</button>
      </Form>
    </header>
  );
}
