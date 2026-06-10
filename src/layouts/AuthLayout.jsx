import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import logoImage from '../assets/logo.png';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link
        to="/"
        className="absolute top-8 left-8 flex items-center space-x-2 font-bold text-xl tracking-tight text-foreground"
      >
        <img src={logoImage} alt="FlowState Logo" className="w-8 h-8 object-contain" />
        <span>FlowState</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md"
      >
        <Outlet />
      </motion.div>
    </div>
  );
}
