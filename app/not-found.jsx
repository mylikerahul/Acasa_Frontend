"use client";

import { useState } from "react";
import { Home, ArrowLeft, RefreshCw, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
    window.location.reload();
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  const floatVariants = {
    initial: { y: 0 },
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <motion.div
        className="absolute top-20 left-10 w-32 h-32 rounded-full bg-blue-500/5"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-20 right-10 w-40 h-40 rounded-full bg-blue-500/5"
        animate={{
          scale: [1.2, 1, 1.2],
          rotate: [90, 0, 90],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute top-1/2 left-1/4 w-24 h-24 rounded-full bg-purple-500/5"
        animate={{
          scale: [1, 1.3, 1],
          x: [0, 20, 0],
          y: [0, -20, 0],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <motion.div
        className="max-w-2xl w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Main Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100"
          whileHover={{ boxShadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)" }}
        >
          {/* Header */}
          <motion.div 
            className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6 text-white relative overflow-hidden"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 opacity-50"
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear"
              }}
            />
            <div className="flex items-center gap-4 relative z-10">
              <motion.div 
                className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center"
                variants={floatVariants}
                initial="initial"
                animate="animate"
              >
                <motion.span 
                  className="text-3xl font-bold"
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  404
                </motion.span>
              </motion.div>
              <div>
                <motion.h1 
                  className="text-2xl font-bold mb-1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Page Not Found
                </motion.h1>
                <motion.p 
                  className="text-blue-100 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  The page you're looking for doesn't exist
                </motion.p>
              </div>
            </div>
            
            {/* Animated wave effect */}
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-1 bg-white/30"
              animate={{
                scaleX: [0, 1, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </motion.div>

          {/* Content */}
          <motion.div 
            className="p-8"
            variants={itemVariants}
          >
            {/* Image Section */}
            <motion.div 
              className="mb-8"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div 
                className="relative rounded-xl overflow-hidden border-2 border-gray-200 shadow-lg aspect-video bg-gray-50"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <div
                  className="w-full h-full bg-center bg-no-repeat bg-cover"
                  style={{
                    backgroundImage:
                      'url("https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif")',
                  }}
                />
              </motion.div>
            </motion.div>

            {/* Message */}
            <motion.div 
              className="mb-8 space-y-4"
              variants={itemVariants}
            >
              <motion.div 
                className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                whileHover={{ 
                  borderColor: "rgb(59, 130, 246)",
                  transition: { duration: 0.2 }
                }}
              >
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                </motion.div>
                <div className="text-sm text-gray-700">
                  <p className="font-semibold mb-2 text-gray-900">What might have happened?</p>
                  <ul className="space-y-1.5 text-gray-600">
                    {[
                      "The page URL might be incorrect",
                      "The page has been moved or deleted",
                      "You followed an outdated link"
                    ].map((text, index) => (
                      <motion.li
                        key={index}
                        className="flex items-center gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                      >
                        <motion.span 
                          className="w-1.5 h-1.5 rounded-full bg-blue-500"
                          animate={{
                            scale: [1, 1.3, 1],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: index * 0.3,
                            ease: "easeInOut"
                          }}
                        />
                        {text}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div 
              className="space-y-3"
              variants={itemVariants}
            >
           

              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  onClick={handleGoBack}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all duration-200"
                  whileHover={{ scale: 1.05, borderColor: "rgb(59, 130, 246)" }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Go Back
                </motion.button>

                <motion.button
                  onClick={handleRefresh}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all duration-200"
                  whileHover={{ scale: 1.05, borderColor: "rgb(59, 130, 246)" }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                  Refresh
                </motion.button>
              </div>
            </motion.div>
          </motion.div>

        
        </motion.div>

        {/* Quick Links */}
        <motion.div
          className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          {[
            { href: "/admin/dashboard", label: "Dashboard" },
            { href: "/admin/payments", label: "Payments" },
            { href: "/admin/settings", label: "Settings" },
            { href: "/admin/support", label: "Support" }
          ].map((link, index) => (
            <motion.div key={link.href} className="flex items-center gap-4">
              <motion.a
                href={link.href}
                className="text-gray-600 hover:text-blue-500 font-medium transition-colors relative"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 + index * 0.1 }}
              >
                {link.label}
                <motion.span
                  className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500"
                  whileHover={{ width: "100%" }}
                  transition={{ duration: 0.3 }}
                />
              </motion.a>
              {index < 3 && (
                <motion.span 
                  className="text-gray-300"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.3 + index * 0.1 }}
                >
                  •
                </motion.span>
              )}
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}