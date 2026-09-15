import { useUser } from '../../../../hooks/useUser';
import { Button } from '../../../ui/Button';
import { Icon } from '../../../ui/Icon';

export interface UserProps {
	isWhite?: boolean;
}
export const User = ({ isWhite }: UserProps) => {
	const { user } = useUser();
	const isLoggedIn = !!user.value?.email;

	return (
		<div
			data-logged={isLoggedIn}
			data-is-white={isWhite}
			className="dropdown dropdown-center dropdown-hover group hover:text-primary-700"
		>
			<div className="lg:p-2">
				<a
					className="flex items-center gap-2"
					href={isLoggedIn ? '/_secure/account#/profile' : '/login'}
					aria-label="botão de login"
				>
					<Icon
						id="User"
						className={`${isWhite ? 'text-white' : 'text-neutral-0'} shrink-0`}
						width={19}
						height={19}
						strokeWidth={0}
						fill="none"
					/>
					{!isLoggedIn && (
						<span className="font-lato text-sm font-bold text-white md:hidden">Login/Cadastre-se</span>
					)}
					{isLoggedIn && (
						<span className="font-lato text-neutral-1 group-hover:text-primary-700 text-sm font-bold group-data-[is-white='true']:text-white lg:hidden">
							{user?.value?.email}
						</span>
					)}
					{!isLoggedIn && (
						<ul className="dropdown-content font-lato top-6 right-1/2 hidden translate-x-1/2 rounded-lg bg-white px-5 py-1 text-center text-sm text-[#382F2D] shadow-lg group-hover:block">
							<li>
								{/* Seta decorativa do tooltip. Fica dentro do <li> porque um <ul> só pode ter
								    <li> como filho direto; o <li> é `static`, então o offset parent
								    continua sendo o <ul>. */}
								<div
									aria-hidden="true"
									style={{
										position: 'absolute',
										top: '-10px',
										right: '50%',
										transform: 'translateX(50%)',
										width: '0',
										height: '0',
										borderLeft: '10px solid transparent',
										borderRight: '10px solid transparent',
										borderBottom: '10px solid #fff',
									}}
								/>
								<span>Login/Cadastrar</span>
							</li>
						</ul>
					)}
				</a>
			</div>
			<ul className="dropdown-content font-lato top-11 right-1/2 w-52 translate-x-1/2 bg-white py-1.5 text-center text-sm text-[#382F2D] shadow-lg group-data-[logged=false]:hidden before:absolute before:bottom-full before:left-0 before:h-4 before:w-full before:bg-transparent max-lg:hidden">
				<li>
					{/* Seta decorativa do tooltip. Fica dentro do <li> porque um <ul> só pode ter <li>
					    como filho direto; o <li> é `static`, então o offset parent continua sendo o <ul>. */}
					<div
						aria-hidden="true"
						style={{
							position: 'absolute',
							top: '-10px',
							right: '50%',
							transform: 'translateX(50%)',
							width: '0',
							height: '0',
							borderLeft: '10px solid transparent',
							borderRight: '10px solid transparent',
							borderBottom: '10px solid #fff',
						}}
					/>
					<span className="block px-4 py-2">
						<strong>
							Olá <span>{user?.value?.givenName}</span>!
						</strong>{' '}
						Bem-vindo
					</span>
				</li>
				<li className="hover:underline">
					<a className="block px-4 py-2" href="/_secure/account#/orders">
						Meus pedidos
					</a>
				</li>
				<li className="hover:underline">
					<a className="block px-4 py-2" href="/_secure/account#/profile">
						Minha conta
					</a>
				</li>
				<li className="hover:underline">
					<a className="block px-4 py-2" href="/fale-conosco">
						Fale conosco
					</a>
				</li>
				<li className="text-danger-700 hover:underline">
					<Button
						onClick={() => {
							window.location.href = `${window.location.origin}/api/vtexid/pub/logout?scope=torratorra&returnUrl=${window.location?.href}`;
						}}
						className="text-danger-700 mx-auto block px-4 py-2"
					>
						Sair
					</Button>
				</li>
			</ul>
		</div>
	);
};
