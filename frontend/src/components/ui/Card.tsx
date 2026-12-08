import React from 'react';

type Props = { children: React.ReactNode; className?: string };

export const Card = ({ children, className = '' }: Props) => <div className={`folha ${className}`}>{children}</div>;
export const CardHeader = ({ children, className = '' }: Props) => <div className={`folha-topo ${className}`}>{children}</div>;
export const CardContent = ({ children, className = '' }: Props) => <div className={`folha-corpo ${className}`}>{children}</div>;
export const CardFooter = ({ children, className = '' }: Props) => <div className={`folha-rodape ${className}`}>{children}</div>;
