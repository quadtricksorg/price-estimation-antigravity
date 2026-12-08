import React from 'react';
import {
  Clapperboard,
  Cloud,
  CodeXml,
  LayoutPanelTop,
  Palette,
  Smartphone,
} from 'lucide-react';
import type { ServiceConfig } from '../../types/pricing';

interface ServiceIconProps {
  name: ServiceConfig['iconName'];
  className?: string;
}

export const ServiceIcon: React.FC<ServiceIconProps> = ({ name, className = 'size-5' }) => {
  switch (name) {
    case 'LayoutPanelTop':
      return <LayoutPanelTop className={className} aria-hidden="true" />;
    case 'CodeXml':
      return <CodeXml className={className} aria-hidden="true" />;
    case 'Smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'Palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'Clapperboard':
      return <Clapperboard className={className} aria-hidden="true" />;
    case 'Cloud':
      return <Cloud className={className} aria-hidden="true" />;
  }
};
