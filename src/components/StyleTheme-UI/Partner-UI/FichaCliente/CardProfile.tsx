// src/components/themeStyle/FichaCliente/ProfileSidebar.tsx

import React from 'react';
import Image from 'next/image';
import { Mail, Phone, Calendar, MapPin, Github, Twitter, Instagram, Linkedin, Globe, Folder, Database, MessageCircle, User, Users, UserCheck, Tag, Star, Edit } from 'lucide-react';

export interface FichaClienteProps {
  partner: any;
  brand?: any;
}

export function ProfileSidebar({ partner, brand }: FichaClienteProps) {
  const [useLogo, setUseLogo] = React.useState(true);
  const name = brand?.brandName || partner?.nome_empresa || "Sem Nome";
  const specialty = brand?.brandSpecialty || "Sem Especialidade";
  const email = partner?.email_contato || "Sem email";
  const phone = brand?.internalWhatsapp || partner?.responsavel || "Sem telefone";
  const location = partner?.squad_name ? `Squad ${partner.squad_name}` : "Geral";
  
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=222222&color=F54814`;
  const avatar = (useLogo && brand?.logoUrl) ? brand.logoUrl : defaultAvatar;
  const createdAt = partner?.createdAt ? new Date(partner.createdAt.seconds * 1000).toLocaleDateString() : "Recent";

  // URL Formatters
  const formatWhatsapp = (p: string) => {
    if (p === "Sem telefone" || !p) return null;
    const clean = p.replace(/\D/g, '');
    if (clean.length < 8) return null;
    return `https://api.whatsapp.com/send/?phone=55${clean}`;
  };

  const formatInstagram = (userOrUrl: string) => {
    if (!userOrUrl) return null;
    if (userOrUrl.startsWith('http')) return userOrUrl;
    return `https://www.instagram.com/${userOrUrl.replace('@', '')}`;
  };

  const formatLinkedin = (userOrUrl: string) => {
    if (!userOrUrl) return null;
    if (userOrUrl.startsWith('http')) return userOrUrl;
    return `https://www.linkedin.com/in/${userOrUrl.replace('@', '')}`;
  };

  const formatTiktok = (userOrUrl: string) => {
    if (!userOrUrl) return null;
    if (userOrUrl.startsWith('http')) return userOrUrl;
    return `https://www.tiktok.com/@${userOrUrl.replace('@', '')}`;
  };

  const formatUrl = (url: string) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `https://${url}`;
  };

  const whatsappLink = formatWhatsapp(phone);
  const instaLink = formatInstagram(brand?.internalInstagram);
  const tiktokLink = formatTiktok(brand?.internalTiktok);
  const siteLink = formatUrl(brand?.brandWebsite);
  const driveLink = formatUrl(brand?.internalDrive);
  const linkedinLink = formatLinkedin(brand?.internalLinkedin);

  const getInstaUsername = (userOrUrl: string) => {
    if (!userOrUrl) return null;
    let clean = userOrUrl.replace('https://www.instagram.com/', '').replace('https://instagram.com/', '').replace(/\//g, '');
    if (!clean.startsWith('@')) clean = '@' + clean;
    return clean;
  };
  const instaUsername = getInstaUsername(brand?.internalInstagram);

  return (
    <aside className="w-full lg:w-80 card-dark-glass rounded-lg border border-white/10 p-4 md:p-6 lg:sticky lg:top-8 h-fit card-dark-glass flex flex-col">
      {/* Profile Image */}
      <div className="flex flex-col items-center">
        <div className="relative w-24 h-24 md:w-32 md:h-32 mb-4 md:mb-6 group">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F54814]/20 via-[#F54814]/5 to-transparent animate-pulse-slow" />
          <div className="absolute inset-[2px] rounded-full bg-black/50 overflow-hidden border border-white/10 flex items-center justify-center">
            <Image
              src={avatar}
              alt={name}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          {brand?.logoUrl && (
            <button
              onClick={() => setUseLogo(!useLogo)}
              className="absolute inset-[2px] rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-white hover:text-[#F54814]"
              title={useLogo ? "Usar avatar padrão" : "Usar logotipo"}
            >
              <Edit className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-medium">{useLogo ? "Letra" : "Logo"}</span>
            </button>
          )}
        </div>

        <h1 className="text-xl md:text-2xl font-title text-white mb-1">{name}</h1>
        {instaUsername && (
          <a
            href={instaLink || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12px] text-brand-red font-tittle hover:underline mb-1"
          >
            {instaUsername}
          </a>
        )}
        <div className="flex items-center gap-1.5 px-2 md:px-4 py-1 rounded-md border border-white/10 mt-1">
          <Tag className="w-3 h-3 text-brand-red" />
          <p className="text-[12px] text-gray-500 font-medium font-title">
            {specialty}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/20 my-4 md:my-6" />

      {/* Contact Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 md:gap-5 flex-1">

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 border border-white/10">
            <User className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <p className="text-[10px] text-white font-title uppercase mb-0.5">Nome</p>
            <p className="text-[11px] md:text-xs font-sans text-gray-500 truncate" title={partner?.nome_cliente || 'Sem nome'}>{partner?.nome_cliente || 'Sem nome'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 border border-white/10">
            <Users className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <p className="text-[10px] text-white font-title uppercase mb-0.5">Squad</p>
            <p className="text-[11px] md:text-xs font-sans text-gray-500 truncate" title={partner?.squad_name || 'Sem Squad'}>{partner?.squad_name || 'Sem Squad'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 border border-white/10">
            <UserCheck className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <p className="text-[10px] text-white font-title uppercase mb-0.5">Responsável</p>
            <p className="text-[11px] md:text-xs font-sans text-gray-500 truncate" title={partner?.responsavel || 'Sem responsável'}>{partner?.responsavel || 'Sem responsável'}</p>
          </div>
        </div>


        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 border border-white/10">
            <Star className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <p className="text-[10px] text-white font-title uppercase mb-0.5">Plano</p>
            <p className="text-[11px] md:text-xs font-sans text-gray-500 truncate" title={partner?.plano || 'Nenhum'}>{partner?.plano || 'Nenhum'}</p>
          </div>
        </div>

      </div>

      {/* Social Links / Icons */}
      <div className="flex items-center justify-center gap-2 mt-4 md:mt-6 pt-4 md:pt-6 border-t border-white/10">
        <a
          href={whatsappLink || '#'}
          target={whatsappLink ? "_blank" : undefined}
          rel={whatsappLink ? "noopener noreferrer" : undefined}
          className={`relative w-8 h-8 rounded-md transition-all duration-300 ease-out border border-transparent flex items-center justify-center group ${
            whatsappLink
              ? 'bg-white/5 hover:border-[#25D366]'
              : 'bg-transparent border-white/5 text-white/20 pointer-events-none'
          }`}
          title="WhatsApp"
        >
          <MessageCircle className={`w-4 h-4 transition-colors duration-300 ${whatsappLink ? 'text-[#25D366] group-hover:scale-110' : ''}`} />
          {whatsappLink && <div className="absolute inset-0 rounded-md bg-[#25D366]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
        </a>

        <a
          href={instaLink || '#'}
          target={instaLink ? "_blank" : undefined}
          rel={instaLink ? "noopener noreferrer" : undefined}
          className={`relative w-8 h-8 rounded-md transition-all duration-300 ease-out border border-transparent flex items-center justify-center group ${
            instaLink
              ? 'bg-white/5 hover:border-[#E1306C]'
              : 'bg-transparent border-white/5 text-white/20 pointer-events-none'
          }`}
          title="Instagram"
        >
          <Instagram className={`w-4 h-4 transition-colors duration-300 ${instaLink ? 'text-[#E1306C] group-hover:scale-110' : ''}`} />
          {instaLink && <div className="absolute inset-0 rounded-md bg-[#E1306C]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
        </a>

        <a
          href={tiktokLink || '#'}
          target={tiktokLink ? "_blank" : undefined}
          rel={tiktokLink ? "noopener noreferrer" : undefined}
          className={`relative w-8 h-8 rounded-md transition-all duration-300 ease-out border border-transparent flex items-center justify-center group ${
            tiktokLink
              ? 'bg-white/5 hover:border-[#000000] hover:bg-white/10'
              : 'bg-transparent border-white/5 text-white/20 pointer-events-none'
          }`}
          title="TikTok"
        >
          <svg className={`w-4 h-4 transition-colors duration-300 ${tiktokLink ? 'text-white group-hover:scale-110' : ''}`} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.01.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
          </svg>
          {tiktokLink && <div className="absolute inset-0 rounded-md bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
        </a>

        <a
          href={driveLink || '#'}
          target={driveLink ? "_blank" : undefined}
          rel={driveLink ? "noopener noreferrer" : undefined}
          className={`relative w-8 h-8 rounded-md transition-all duration-300 ease-out border border-transparent flex items-center justify-center group ${
            driveLink
              ? 'bg-white/5 hover:border-[#4285F4]'
              : 'bg-transparent border-white/5 text-white/20 pointer-events-none'
          }`}
          title="Google Drive"
        >
          <Database className={`w-4 h-4 transition-colors duration-300 ${driveLink ? 'text-[#4285F4] group-hover:scale-110' : ''}`} />
          {driveLink && <div className="absolute inset-0 rounded-md bg-[#4285F4]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
        </a>

        <a
          href={siteLink || '#'}
          target={siteLink ? "_blank" : undefined}
          rel={siteLink ? "noopener noreferrer" : undefined}
          className={`relative w-8 h-8 rounded-md transition-all duration-300 ease-out border border-transparent flex items-center justify-center group ${
            siteLink
              ? 'bg-white/5 hover:border-[#F54814]'
              : 'bg-transparent border-white/5 text-white/20 pointer-events-none'
          }`}
          title="Website"
        >
          <Globe className={`w-4 h-4 transition-colors duration-300 ${siteLink ? 'text-[#F54814] group-hover:scale-110' : ''}`} />
          {siteLink && <div className="absolute inset-0 rounded-md bg-[#F54814]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
        </a>

        <a
          href={linkedinLink || '#'}
          target={linkedinLink ? "_blank" : undefined}
          rel={linkedinLink ? "noopener noreferrer" : undefined}
          className={`relative w-8 h-8 rounded-md transition-all duration-300 ease-out border border-transparent flex items-center justify-center group ${
            linkedinLink
              ? 'bg-white/5 hover:border-[#0077B5]'
              : 'bg-transparent border-white/5 text-white/20 pointer-events-none'
          }`}
          title="LinkedIn"
        >
          <Linkedin className={`w-4 h-4 transition-colors duration-300 ${linkedinLink ? 'text-[#0077B5] group-hover:scale-110' : ''}`} />
          {linkedinLink && <div className="absolute inset-0 rounded-md bg-[#0077B5]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
        </a>
      </div>
    </aside>
  );
}
