import './globals.css';
import { Header } from '../components/Header';

export const metadata = {
  title: 'AI Job Assistant Pro',
  description: 'MVP starter for resume + vacancies + interview prep',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
