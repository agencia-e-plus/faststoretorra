import { useState } from 'react';

import type { OurStore } from '../../../sdk/partoo/our-stores/types';
import { Icon } from '../../ui/Icon';

const formatPhone = (phone: string) => {
	const cleaned = `${phone}`.replace(/\D/g, '');
	const match = cleaned.match(/^(\d{2})(\d{4})(\d{4})$/);

	if (match) {
		return `(${match[1]}) ${match[2]}-${match[3]}`;
	}

	return phone;
};

const formatDate = (ymd: string) => {
	const parts = ymd.split('-');
	const year = parts[0];
	return parts.reverse().join('/').replace(year, year.slice(2, 4));
};

const formatDayHours = (hours: string | string[] | undefined) => {
	if (!hours || (Array.isArray(hours) && hours.length === 0)) {
		return 'Fechado';
	}

	return Array.isArray(hours) ? hours.join(', ') : hours;
};

export const OurStoresCard = ({
	address_full,
	zipcode,
	open_hours,
	contacts,
	lat,
	lon,
	specific_hours,
	custom_fields,
}: OurStore) => {
	const [hoursOpen, setHoursOpen] = useState(false);
	const displayName = custom_fields[0]?.value ?? '';
	const phone = contacts[0]?.phone_numbers?.[0];

	return (
		<div className="max-h-max rounded-3xl px-8 py-3.5 shadow-lg">
			<h3 className="text-primary-700 text-heading-3 mb-0.5 min-h-14 font-bold">{displayName}</h3>
			<div className="bg-primary-700 mb-6 h-1 w-18 rounded-xl" />
			<p className="text-grey-102 text-xs">{address_full}</p>
			<p className="text-grey-102 mb-12 text-xs">CEP: {zipcode}</p>
			<div>
				<button
					type="button"
					className="text-secondary-600 flex cursor-pointer items-center text-sm font-semibold"
					onClick={() => setHoursOpen((open) => !open)}
				>
					Horário de funcionamento{' '}
					<Icon
						id="ChevronUp"
						width={21}
						height={21}
						strokeWidth={1}
						className={hoursOpen ? '' : '-scale-y-100'}
					/>
				</button>
				<div className={`${hoursOpen ? 'block' : 'hidden'} text-grey-102 text-sm font-semibold`}>
					<p className="flex items-center justify-between">
						<span>segunda-feira</span>
						<span>{formatDayHours(open_hours.monday)}</span>
					</p>
					<p className="flex items-center justify-between">
						<span>terça-feira</span>
						<span>{formatDayHours(open_hours.tuesday)}</span>
					</p>
					<p className="flex items-center justify-between">
						<span>quarta-feira</span>
						<span>{formatDayHours(open_hours.wednesday)}</span>
					</p>
					<p className="flex items-center justify-between">
						<span>quinta-feira</span>
						<span>{formatDayHours(open_hours.thursday)}</span>
					</p>
					<p className="flex items-center justify-between">
						<span>sexta-feira</span>
						<span>{formatDayHours(open_hours.friday)}</span>
					</p>
					<p className="flex items-center justify-between">
						<span>sábado</span>
						<span>{formatDayHours(open_hours.saturday)}</span>
					</p>
					<p className="flex items-center justify-between">
						<span>domingo</span>
						<span>{formatDayHours(open_hours.sunday)}</span>
					</p>

					<div>
						<p className="text-info-100 mt-5 text-sm">Horários Específicos</p>
						{specific_hours.open.map((hour) => (
							<p key={`open-${hour.starts_at}`} className="flex items-center justify-between">
								<span>{formatDate(hour.starts_at)}</span>
								<span>{hour.open_hours[0]}</span>
							</p>
						))}
						{specific_hours.close.map((hour) => (
							<p key={`close-${hour.starts_at}`} className="flex items-center justify-between">
								<span>{formatDate(hour.starts_at)}</span>
								<span>{hour.open_hours[0] ? hour.open_hours[0] : 'Fechado'}</span>
							</p>
						))}
					</div>
				</div>
			</div>
			{phone ? (
				<div>
					<p className="text-info-100 text-base font-semibold">Telefone</p>
					<a href={`tel:+55${phone}`} className="text-grey-102 text-xs font-semibold">
						{formatPhone(phone)}
					</a>
				</div>
			) : null}
			<a
				className="bg-secondary-700 mt-4 mb-5 block rounded-full py-4 text-center text-sm font-semibold text-white"
				href={`https://maps.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=driving`}
				target="_blank"
				rel="noopener noreferrer"
			>
				Gerar rota até esta loja
			</a>
		</div>
	);
};
