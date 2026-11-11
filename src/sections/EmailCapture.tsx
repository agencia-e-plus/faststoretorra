/**
 * Deco section for `EmailCapture`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof EmailCapture>.
 */
import type { ComponentType } from 'react';

import { EmailCapture } from '../components/sections/email-capture';

/** @title Google Sheets */
export interface GoogleSheetsIntegration {
	/**
	 * @title Destino
	 * @readOnly
	 * @default googleSheets
	 */
	destination: 'googleSheets';
	/**
	 * @title URL do Web App (Apps Script)
	 * @description URL `https://script.google.com/macros/s/.../exec` do Apps Script publicado na planilha que recebe os leads.
	 */
	webAppUrl: string;
	/**
	 * @title Nome da aba
	 * @default Leads
	 */
	sheetName?: string;
}

/** @title Salesforce */
export interface SalesforceIntegration {
	/**
	 * @title Destino
	 * @readOnly
	 * @default salesforce
	 */
	destination: 'salesforce';
	/**
	 * @title Modo
	 * @description API: cria ou atualiza o Lead/Contact pelo e-mail (credenciais SALESFORCE_* no servidor). Web-to-Lead: apenas cria Lead.
	 * @default api
	 */
	mode?: 'api' | 'webToLead';
	/**
	 * @title Objeto (modo API)
	 * @default Lead
	 */
	objectType?: 'Lead' | 'Contact';
	/**
	 * @title OID da organização (modo Web-to-Lead)
	 */
	orgId?: string;
	/**
	 * @title Lead Source
	 * @default Site
	 */
	leadSource?: string;
	/** @title Campo: página de origem (API name) */
	fieldPageOrigin?: string;
	/** @title Campo: URL (API name) */
	fieldUrl?: string;
	/** @title Campo: data/hora da conversão (API name) */
	fieldConvertedAt?: string;
	/** @title Campo: UTM Source (API name) */
	fieldUtmSource?: string;
	/** @title Campo: UTM Medium (API name) */
	fieldUtmMedium?: string;
	/** @title Campo: UTM Campaign (API name) */
	fieldUtmCampaign?: string;
	/** @title Campo: UTM Term (API name) */
	fieldUtmTerm?: string;
	/** @title Campo: UTM Content (API name) */
	fieldUtmContent?: string;
}

/** @title Salesforce Marketing Cloud */
export interface SalesforceMarketingCloudIntegration {
	/**
	 * @title Destino
	 * @readOnly
	 * @default salesforceMarketingCloud
	 */
	destination: 'salesforceMarketingCloud';
	/**
	 * @title Event Definition Key (opcional)
	 * @description Chave do API Event do Journey Builder. Vazio = usa a chave configurada no servidor (EMAIL_CAPTURE_SFMC_*).
	 */
	eventDefinitionKey?: string;
	/** @title Coluna: página de origem */
	fieldPageOrigin?: string;
	/** @title Coluna: URL */
	fieldUrl?: string;
	/** @title Coluna: UTM Source */
	fieldUtmSource?: string;
	/** @title Coluna: UTM Medium */
	fieldUtmMedium?: string;
	/** @title Coluna: UTM Campaign */
	fieldUtmCampaign?: string;
	/** @title Coluna: UTM Term */
	fieldUtmTerm?: string;
	/** @title Coluna: UTM Content */
	fieldUtmContent?: string;
}

/** @title {{{id}}} */
export interface Campaign {
	/**
	 * @title Identificador
	 * @description Único por captação; usado para lembrar quem já converteu e enviado junto com o lead.
	 */
	id: string;
	/**
	 * @title Ativo
	 * @default true
	 */
	active?: boolean;
	/**
	 * @title Página(s)
	 * @description Path, slug ou URL (ex.: /colecao-exclusiva). Termine com * para incluir subpáginas (ex.: /colecao-exclusiva*).
	 */
	paths: Array<{
		/** @title Path / URL */
		path: string;
	}>;
	/** @title Conteúdo */
	content?: {
		/** @title Título */
		title?: string;
		/** @title Subtítulo */
		subtitle?: string;
		/** @title Descrição */
		description?: string;
		/**
		 * @title Placeholder do e-mail
		 * @default Digite seu e-mail
		 */
		emailPlaceholder?: string;
		/**
		 * @title Texto do CTA
		 * @default Quero acessar
		 */
		ctaText?: string;
		/**
		 * @title Mensagem de sucesso
		 * @default E-mail cadastrado com sucesso!
		 */
		successMessage?: string;
		/**
		 * @title Mensagem de erro
		 * @default Não foi possível concluir o cadastro. Tente novamente.
		 */
		errorMessage?: string;
		/**
		 * @title Mensagem de e-mail inválido
		 * @default Informe um e-mail válido.
		 */
		invalidEmailMessage?: string;
	};
	/** @title Imagens */
	images?: {
		/**
		 * @title Banner desktop
		 * @format image-uri
		 */
		desktop?: string;
		/**
		 * @title Banner mobile
		 * @description Se só um banner for cadastrado, ele é usado nos dois tamanhos.
		 * @format image-uri
		 */
		mobile?: string;
		/** @title Texto alternativo */
		alt?: string;
	};
	/** @title Layout */
	layout?: {
		/**
		 * @title Cor de fundo
		 * @format color
		 * @default #ffffff
		 */
		backgroundColor?: string;
		/**
		 * @title Cor do texto
		 * @format color
		 * @default #1a1a1a
		 */
		textColor?: string;
		/**
		 * @title Cor do botão
		 * @format color
		 * @default #e30613
		 */
		buttonColor?: string;
		/**
		 * @title Cor do texto do botão
		 * @format color
		 * @default #ffffff
		 */
		buttonTextColor?: string;
		/**
		 * @title Border radius
		 * @default 12px
		 */
		borderRadius?: string;
		/**
		 * @title Alinhamento dos textos
		 * @default center
		 */
		textAlign?: 'left' | 'center' | 'right';
	};
	/** @title Proteção */
	protection?: {
		/**
		 * @title Bloquear conteúdo da página até informar o e-mail?
		 * @description Bloqueia apenas o conteúdo principal (main). Header e Footer nunca são bloqueados.
		 * @default false
		 */
		blockContent?: boolean;
		/**
		 * @title Aplicar blur no conteúdo
		 * @description Com bloqueio ativo: mostra o conteúdo desfocado ao fundo (sem interação). Desligado: o conteúdo fica oculto.
		 * @default false
		 */
		blur?: boolean;
		/**
		 * @title Permitir fechar o modal
		 * @description Exibe o botão de fechar e permite ESC. Com bloqueio ativo, o conteúdo continua bloqueado ao fechar.
		 * @default true
		 */
		allowClose?: boolean;
	};
	/**
	 * @title Exibir novamente após
	 * @description Depois de uma captação com sucesso. "Sempre" = em toda visita; "Nunca" = não exibe mais.
	 * @default 30d
	 */
	recurrence?: 'always' | '1d' | '7d' | '30d' | 'never';
	/** @title Integração */
	integration: GoogleSheetsIntegration | SalesforceIntegration | SalesforceMarketingCloudIntegration;
}

/**
 * @title Captação de E-mail - Lojas Torra
 * @description Modal de captação de e-mail por página, com bloqueio opcional do conteúdo principal. Adicione nas Global Sections.
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Necessário para o bloqueio ser aplicado desde o carregamento (sem flash do conteúdo).
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/** @title Captações */
	campaigns?: Campaign[];
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = EmailCapture as unknown as ComponentType<Props>;

export default function EmailCaptureSection(props: Props) {
	return <FastStoreSection {...props} />;
}
