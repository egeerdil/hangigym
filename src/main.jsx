import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import App from './Kok.jsx'
import './stil.css'
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><App /></MotionConfig>)
