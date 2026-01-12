import React from 'react';
import './Portfolio.css';
import BMI from '../../assets/BMI.jpeg';
import Calculator from '../../assets/Calculator.jpeg';
import GuessNumber from '../../assets/GuessNumber.png';
import PigGame from '../../assets/PigGame.png';
import TempConv from '../../assets/TempConv.png';
import Profile from '../../assets/Portfolio.png';
import Catalogue from '../../assets/catalogue.png';

const Portfolio = ({ innerRef }) => {
	return (
		<section id="Portfolio">
			<h5>My Recent Work</h5>
			<h2>PortFolio</h2>

			<div className="container portfolio_container">
				<article className="portfolio_item">
					<div className="portfolio_item-img">
						<img src={Catalogue} alt="Portfolio" />
					</div>
					<h3>Catalogue</h3>
					<div className="portfolio_item-cta">
						<a
							href="https://github.com/AkshayPise1112/Catalogue"
							target="_blank"
							className="btn"
						>
							GitHub
						</a>
						{/* <a
							href="www.github.com"
							target="_blank"
							className="btn btn-Primary"
						>
							Live Demo
						</a> */}
					</div>
				</article>
				<article className="portfolio_item">
					<div className="portfolio_item-img">
						<img src={Profile} alt="Portfolio" />
					</div>
					<h3>Portfolio Website</h3>
					<div className="portfolio_item-cta">
						<a
							href="https://github.com/yashamte72/My-Portfolio/tree/main"
							target="_blank"
							className="btn"
						>
							GitHub
						</a>
						<a href="#" className="btn btn-Primary">
							Live Demo
						</a>
					</div>
						
				</article>
			</div>
		</section>
	);
};

export default Portfolio;
