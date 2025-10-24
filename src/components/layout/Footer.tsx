// src/components/layout/Footer.tsx
import { Linkedin, Instagram, Mail } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer id="contact" className="bg-gray-900 text-gray-400">
      <div className="container mx-auto py-8 px-6 flex flex-col md:flex-row justify-between items-center">
        <div className="text-center md:text-left">
          <p>&copy; {new Date().getFullYear()} Codita. All rights reserved.</p>
        </div>
        <div className="flex items-center gap-6 mt-4 md:mt-0">
          <a href="mailto:codita.team@gmail.com" className="flex items-center gap-2 hover:text-white transition-colors text-sm">
                <Mail className="h-5 w-5" />
                <span>codita.team@gmail.com</span>
             </a>
          <Link href="https://www.linkedin.com/company/codita" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
            <Linkedin className="h-6 w-6" />
          </Link>
          <Link href="https://www.instagram.com/codita.official" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
            <Instagram className="h-6 w-6" />
          </Link>
        </div>
      </div>
    </footer>
  );
}