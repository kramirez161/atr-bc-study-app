import { Link } from 'react-router-dom'
import Disclaimer from '../components/Disclaimer'

export default function About() {
  return (
    <section className="narrow">
      <h1>About ATR-BC PREP</h1>
      <p>
        ATR-BC PREP is the practice companion to the ATR-BC Exam Prep course by Dr. Kelvin A. Ramirez, PhD, ATR-BC, LCAT, LPAT. It follows ATCB's
        published six-domain content outline: Facilitate Treatment (30%), Professional Practice and Ethical Responsibilities (25%), Assessments (15%),
        Theoretical Approaches (10%), Professional Development and Research (10%), and Administrative Functions and Program Management (10%).
      </p>
      <h2>Privacy</h2>
      <p>The app stores your name, email and study progress only. It does not collect client or health information. Ask Dr. Ramirez to delete your data at any time.</p>
      <Disclaimer />
      <p><Link to="/">Back</Link></p>
    </section>
  )
}
