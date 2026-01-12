import React from 'react';
import { BsLinkedin } from 'react-icons/bs';
import { BsGithub } from 'react-icons/bs';
import { FaInstagram } from 'react-icons/fa6';

const HeaderSocials = () => {
	return (
		<div className="header_social">
			<a
				href="https://www.linkedin.com/in/yash-amte-90902b300/"
				target="_blank"
				className="links"
			>
				<BsLinkedin />
			</a>
			<a
				href="https://github.com/yashamte72"
				target="_blank"
				className="links"
			>
				<BsGithub />
			</a>
			<a
				href="https://www.instagram.com/yashhhh__xvii/"
				target="_blank"
				className="links"
			>
				<FaInstagram />
			</a>
		</div>
	);
};

export default HeaderSocials;
