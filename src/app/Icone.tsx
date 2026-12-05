// Icônes Lucide nommées par chaîne (contenus, badges) : seules celles-ci entrent dans le paquet.
import {
  Bath, Bed, Brain, Gift, Grid3x3, HeartHandshake, Hourglass, BedSingle, BookOpen, Briefcase, Building, Car, Caravan, CloudRain, Coffee, Compass, DoorOpen, Eye, Feather, FerrisWheel,
  Flame, Footprints, Heart, Hotel, House, Layers, Luggage, MapIcon, Moon, Mountain, Sailboat, Shapes, Ship, Shirt, ShowerHead, Sofa,
  Sparkles, Star, Sun, Sunset, Target, Tent, TrainFront, TreePine, Trees, Trophy, Umbrella, Utensils, WashingMachine, Waves, type LucideIcon,
} from 'lucide-react';

const ICONES: Record<string, LucideIcon> = {
  brain: Brain, gift: Gift, grid: Grid3x3, 'heart-handshake': HeartHandshake, hourglass: Hourglass,
  bath: Bath, bed: Bed, 'bed-single': BedSingle, 'book-open': BookOpen, briefcase: Briefcase, building: Building, car: Car, caravan: Caravan,
  'cloud-rain': CloudRain, coffee: Coffee, compass: Compass, 'door-open': DoorOpen, eye: Eye, feather: Feather, 'ferris-wheel': FerrisWheel,
  flame: Flame, footprints: Footprints, heart: Heart, hotel: Hotel, home: House, house: House, layers: Layers, luggage: Luggage, map: MapIcon,
  moon: Moon, mountain: Mountain, sailboat: Sailboat, shapes: Shapes, ship: Ship, shirt: Shirt, 'shower-head': ShowerHead, sofa: Sofa,
  sparkles: Sparkles, star: Star, sun: Sun, sunset: Sunset, target: Target, tent: Tent, 'train-front': TrainFront, 'tree-pine': TreePine,
  trees: Trees, trophy: Trophy, umbrella: Umbrella, utensils: Utensils, 'washing-machine': WashingMachine, waves: Waves,
};

export function Icone({ nom, taille = 18 }: { nom: string; taille?: number }) {
  const C = ICONES[nom] ?? Sparkles;
  return <C size={taille} aria-hidden />;
}
