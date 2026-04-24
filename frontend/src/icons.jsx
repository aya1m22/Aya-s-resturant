import React from 'react';

const Icon = ({ label, symbol, size = 18, style = {}, ...rest }) => (
  <span role="img" aria-label={label} style={{ fontSize: size, lineHeight: 1, display: 'inline-block', verticalAlign: 'middle', ...style }} {...rest}>
    {symbol}
  </span>
);

export const ShoppingBag = (p) => <Icon {...p} label="shopping bag" symbol="🛍️" />;
export const User = (p) => <Icon {...p} label="user" symbol="👤" />;
export const Menu = (p) => <Icon {...p} label="menu" symbol="☰" />;
export const X = (p) => <Icon {...p} label="close" symbol="✖️" />;

export const Trash2 = (p) => <Icon {...p} label="trash" symbol="🗑️" />;
export const Plus = (p) => <Icon {...p} label="plus" symbol="＋" />;
export const Minus = (p) => <Icon {...p} label="minus" symbol="−" />;
export const ArrowRight = (p) => <Icon {...p} label="arrow right" symbol="➡️" />;
export const ArrowLeft = (p) => <Icon {...p} label="arrow left" symbol="⬅️" />;

export const Star = (p) => <Icon {...p} label="star" symbol="⭐" />;
export const Clock = (p) => <Icon {...p} label="clock" symbol="⏱️" />;
export const MapPin = (p) => <Icon {...p} label="map pin" symbol="📍" />;
export const ShoppingCart = (p) => <Icon {...p} label="shopping cart" symbol="🛒" />;
export const Truck = (p) => <Icon {...p} label="truck" symbol="🚚" />;
export const Shield = (p) => <Icon {...p} label="shield" symbol="🛡️" />;

export const Utensils = (p) => <Icon {...p} label="utensils" symbol="🍴" />;
export const Zap = (p) => <Icon {...p} label="zap" symbol="⚡" />;
export const ShieldCheck = (p) => <Icon {...p} label="shield check" symbol="✅" />;
export const Heart = (p) => <Icon {...p} label="heart" symbol="❤️" />;

export const LogOut = (p) => <Icon {...p} label="logout" symbol="⇦" />;
export const Package = (p) => <Icon {...p} label="package" symbol="📦" />;

export const Mail = (p) => <Icon {...p} label="mail" symbol="✉️" />;
export const Phone = (p) => <Icon {...p} label="phone" symbol="📞" />;
export const Send = (p) => <Icon {...p} label="send" symbol="📤" />;

export default Icon;
