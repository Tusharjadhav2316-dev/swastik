import React from "react";
import {
  MessageSquare, Send, Video, Mail, Music, Tv, BookOpen, HardDrive, FileText,
  Grid3x3, Calendar, Globe, MapPin, Image, Code2, Code, ArrowUp, ShoppingBag,
  Coffee, Compass, CreditCard, TrendingUp, ExternalLink, HelpCircle, Camera, Briefcase, Hash, PlaySquare, Columns,
  Settings
} from "lucide-react";

interface BrandIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  className?: string;
  size?: number;
}

export default function BrandIcon({ name, className = "w-6 h-6", size = 24, ...props }: BrandIconProps) {
  const normName = name.toLowerCase().trim();

  // Custom high-quality brand SVG paths
  if (normName === "github") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
      </svg>
    );
  }

  if (normName === "instagram") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
      </svg>
    );
  }

  if (normName === "twitter" || normName === "x") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    );
  }

  if (normName === "facebook") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    );
  }

  if (normName === "linkedin") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"/>
      </svg>
    );
  }

  if (normName === "slack") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042zM8.823 5.043a2.528 2.528 0 0 1-2.52-2.52A2.528 2.528 0 0 1 8.823 0a2.528 2.528 0 0 1 2.52 2.522v2.52h-2.52zm0 1.261a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.52 2.522H3.78a2.528 2.528 0 0 1-2.522-2.522V8.824a2.528 2.528 0 0 1 2.522-2.52h5.043zm10.135 3.696a2.528 2.528 0 0 1 2.522-2.52 2.528 2.528 0 0 1 2.52 2.52 2.528 2.528 0 0 1-2.52 2.522h-2.522v-2.522zm-1.262 0a2.528 2.528 0 0 1-2.52 2.522h-5.043a2.528 2.528 0 0 1-2.522-2.522V3.78a2.528 2.528 0 0 1 2.522-2.522h5.043a2.528 2.528 0 0 1 2.52 2.522v5.043zm-3.78 10.135a2.528 2.528 0 0 1 2.52 2.52 2.528 2.528 0 0 1-2.52 2.522 2.528 2.528 0 0 1-2.522-2.522v-2.52h2.522zm0-1.262a2.528 2.528 0 0 1-2.522-2.52v-5.043a2.528 2.528 0 0 1 2.522-2.52h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043h-5.043z"/>
      </svg>
    );
  }

  if (normName === "youtube") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.507a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.87.507 9.388.507 9.388.507s7.518 0 9.388-.507a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    );
  }

  if (normName === "trello") {
    return (
      <svg role="img" viewBox="0 0 24 24" className={className} width={size} height={size} fill="currentColor" {...props}>
        <path d="M22.222 0H1.778C.797 0 0 .797 0 1.778v20.444C0 23.203.797 24 1.778 24h20.444C23.203 24 24 23.203 24 22.222V1.778C24 .797 23.203 0 22.222 0zM10.667 17.778c0 .981-.797 1.778-1.778 1.778H4.444a1.778 1.778 0 0 1-1.778-1.778V4.444c0-.981.797-1.778 1.778-1.778h4.444c.981 0 1.778.797 1.778 1.778v13.334zm10.666-5.334c0 .981-.797 1.778-1.778 1.778h-4.444a1.778 1.778 0 0 1-1.778-1.778V4.444c0-.981.797-1.778 1.778-1.778h4.444c.981 0 1.778.797 1.778 1.778v8.000z"/>
      </svg>
    );
  }

  // Fallbacks using Lucide Icons
  switch (normName) {
    case "messagesquare":
      return <MessageSquare className={className} size={size} {...props} />;
    case "send":
      return <Send className={className} size={size} {...props} />;
    case "video":
      return <Video className={className} size={size} {...props} />;
    case "mail":
      return <Mail className={className} size={size} {...props} />;
    case "music":
      return <Music className={className} size={size} {...props} />;
    case "tv":
      return <Tv className={className} size={size} {...props} />;
    case "bookopen":
      return <BookOpen className={className} size={size} {...props} />;
    case "harddrive":
      return <HardDrive className={className} size={size} {...props} />;
    case "filetext":
      return <FileText className={className} size={size} {...props} />;
    case "grid3x3":
      return <Grid3x3 className={className} size={size} {...props} />;
    case "calendar":
      return <Calendar className={className} size={size} {...props} />;
    case "globe":
      return <Globe className={className} size={size} {...props} />;
    case "mappin":
      return <MapPin className={className} size={size} {...props} />;
    case "image":
      return <Image className={className} size={size} {...props} />;
    case "code2":
      return <Code2 className={className} size={size} {...props} />;
    case "code":
      return <Code className={className} size={size} {...props} />;
    case "arrowup":
      return <ArrowUp className={className} size={size} {...props} />;
    case "shoppingbag":
      return <ShoppingBag className={className} size={size} {...props} />;
    case "coffee":
      return <Coffee className={className} size={size} {...props} />;
    case "compass":
      return <Compass className={className} size={size} {...props} />;
    case "creditcard":
      return <CreditCard className={className} size={size} {...props} />;
    case "trendingup":
      return <TrendingUp className={className} size={size} {...props} />;
    case "camera":
      return <Camera className={className} size={size} {...props} />;
    case "briefcase":
      return <Briefcase className={className} size={size} {...props} />;
    case "hash":
      return <Hash className={className} size={size} {...props} />;
    case "playsquare":
      return <PlaySquare className={className} size={size} {...props} />;
    case "columns":
      return <Columns className={className} size={size} {...props} />;
    case "settings":
      return <Settings className={className} size={size} {...props} />;
    default:
      return <ExternalLink className={className} size={size} {...props} />;
  }
}
