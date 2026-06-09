import type { AvailableIcons } from '../../../ui/Icon';
import { Icon, isIcon } from '../../../ui/Icon';
import { icons } from '../../../ui/IconTypes';
import { RichText } from '../../../ui/RichText';
import { HiBotButton } from './HiBotButton';
import { IframeModal } from './IframeModal';

export type EmailType = 'Loja Física' | 'Loja Virtual';

const EMAIL_TYPES: Record<EmailType, string> = {
	'Loja Física':
		'https://formsui.directtalk.com.br/1.0/index.html?id=7694ff75-bdd6-439c-8e69-ec9ba04dd3cc&DepartmentId=8e291b6b-e972-4f17-b53e-edc4ff697aa9&ChannelId=2',
	'Loja Virtual':
		'https://formsui.directtalk.com.br/1.0/index.html?id=76f078ff-ba80-4b4d-be0c-537340366141&DepartmentId=8e291b6b-e972-4f17-b53e-edc4ff697aa9&ChannelId=2',
};

export interface ContactUsItemData {
	srcIcon?: AvailableIcons;
	iconHeight?: number;
	iconWidth?: number;
	text?: string;
	hrefLink?: string;
	external?: boolean;
	featured?: boolean;
	isSendEmail?: boolean;
	emailType?: EmailType;
	labelChat?: boolean;
}

export interface ContactUsItemProps {
	infos: ContactUsItemData[];
}

export const ContactUsItemSchema: SchemaObject<ContactUsItemData> = {
	type: 'object',
	title: 'Item',
	properties: {
		srcIcon: {
			type: 'string',
			title: 'Ícone',
			enum: icons,
		},
		iconHeight: { type: 'number', title: 'Altura do ícone' },
		iconWidth: { type: 'number', title: 'Largura do ícone' },
		text: {
			type: 'string',
			title: 'Texto',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		hrefLink: { type: 'string', title: 'Link' },
		external: { type: 'boolean', title: 'Abrir em nova aba' },
		featured: { type: 'boolean', title: 'Destaque em laranja' },
		isSendEmail: { type: 'boolean', title: 'Abrir formulário de e-mail' },
		emailType: {
			type: 'string',
			title: 'Tipo de e-mail',
			enum: ['Loja Física', 'Loja Virtual'],
		},
		labelChat: { type: 'boolean', title: 'Abrir chat' },
	},
};

export const ContactUsItem = ({ infos }: ContactUsItemProps) => {
	return (
		<>
			{infos?.map((info, index) => {
				const itemKey = info.hrefLink ?? info.text ?? index;

				return (
					<div
						key={itemKey}
						className={`font-lato text-neutral-0 relative mb-4 flex items-center gap-x-[9px] px-7 text-sm ${
							info.featured ? 'text-primary-700 font-bold underline' : ''
						} ${!info.srcIcon ? 'ml-[26px]' : ''}`}
					>
						{info.srcIcon && isIcon(info.srcIcon) && (
							<Icon
								id={info.srcIcon}
								height={info.iconHeight}
								width={info.iconWidth}
								className="text-primary-700 max-h-[20px] max-w-[20px]"
							/>
						)}

						{info.text && !info.hrefLink && !info.isSendEmail && !info.labelChat && (
							<RichText content={info.text} />
						)}

						{info.text && info.hrefLink && (
							<a
								href={info.hrefLink}
								target={info.external ? '_blank' : '_self'}
								rel={info.external ? 'noopener noreferrer' : undefined}
							>
								<RichText content={info.text} />
							</a>
						)}

						{info.isSendEmail && info.emailType && info.text && (
							<IframeModal iframeUrl={EMAIL_TYPES[info.emailType]}>
								<RichText content={info.text} className="underline" />
							</IframeModal>
						)}

						{info.labelChat && info.text && (
							<HiBotButton>
								<RichText content={info.text} className="underline" />
							</HiBotButton>
						)}
					</div>
				);
			})}
		</>
	);
};
