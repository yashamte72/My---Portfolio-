import React from 'react';
import Symbol from '../../assets/logo.png';
import resume from './../../assets/yash amte Resume.pdf';

const Top = () => {
	return (
		<div className="top">
			<div className="symbol">
				<img src={Symbol} alt="A" className="logo" />
				<h1 className="logoName">Yash Amte</h1>
			</div>
			<a href={resume} download={resume.pdf} target="blank" className="btn">
				Download CV
			</a>
		</div>
	);
};

export default Top;
