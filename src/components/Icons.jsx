/**
 * Wrapper base compartilhado pelos ícones SVG do sistema.
 */
function SvgBase({ children, className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Ícone de cifrão para indicadores financeiros e faturamento. */
export function IconDollar({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M12 2v20" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </SvgBase>
  );
}

/** Ícone de tesoura para serviços e agendamentos do salão. */
export function IconScissors({ className }) {
  return (
    <SvgBase className={className}>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.12 15.88" />
      <path d="M14.47 14.48 20 20" />
      <path d="M8.12 8.12 12 12" />
    </SvgBase>
  );
}

/** Ícone de alerta para avisos de estoque baixo. */
export function IconAlertTriangle({ className }) {
  return (
    <SvgBase className={className}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </SvgBase>
  );
}

/** Ícone de clientes cadastradas. */
export function IconUsers({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </SvgBase>
  );
}

/** Ícone de atualização de dados. */
export function IconRefresh({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </SvgBase>
  );
}

/** Ícone de relógio para horários dos atendimentos. */
export function IconClock({ className }) {
  return (
    <SvgBase className={className}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </SvgBase>
  );
}

/** Ícone de caixa para produtos do estoque. */
export function IconPackage({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M16.5 9.4 7.55 4.24" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </SvgBase>
  );
}

/** Ícone de brilho representando a identidade do Studio Luz & Stylo. */
export function IconSparkles({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </SvgBase>
  );
}

/** Ícone de adição para criação de registros e incremento de estoque. */
export function IconPlus({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </SvgBase>
  );
}

/** Ícone de subtração para decremento de saldo em estoque. */
export function IconMinus({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M5 12h14" />
    </SvgBase>
  );
}

/** Ícone de lápis para edição de registros. */
export function IconPencil({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </SvgBase>
  );
}

/** Ícone de lixeira para exclusão de registros. */
export function IconTrash({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </SvgBase>
  );
}

/** Ícone de lupa para campos de pesquisa. */
export function IconSearch({ className }) {
  return (
    <SvgBase className={className}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </SvgBase>
  );
}

/** Ícone de fechar janelas e modais. */
export function IconX({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </SvgBase>
  );
}

/** Ícone de calendário para datas de visita e agenda. */
export function IconCalendar({ className }) {
  return (
    <SvgBase className={className}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </SvgBase>
  );
}

/** Ícone de telefone para contato das clientes. */
export function IconPhone({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </SvgBase>
  );
}

/** Ícone de download para instalação do aplicativo PWA. */
export function IconDownload({ className }) {
  return (
    <SvgBase className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </SvgBase>
  );
}

/** Ícone de confirmação para indicar aplicativo PWA instalado. */
export function IconCheck({ className }) {
  return (
    <SvgBase className={className}>
      <polyline points="20 6 9 17 4 12" />
    </SvgBase>
  );
}
