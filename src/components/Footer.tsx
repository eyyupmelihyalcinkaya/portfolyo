import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="footer">
      <Logo className="footer__mark" />
      <p className="label label--dim">© {new Date().getFullYear()} Eyyüp Melih Yalçınkaya</p>
    </footer>
  );
}
