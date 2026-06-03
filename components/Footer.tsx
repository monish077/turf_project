import React from "react";
import { Phone, Mail, MapPin, Clock, Calendar, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer id="app-footer" className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Box 1: Arena Intro */}
          <div className="space-y-4">
            <span className="font-sans font-extrabold tracking-tight text-lg text-white">
              SS SPORTS <span className="text-green-500 font-mono font-bold">ARENA</span>
            </span>
            <p className="text-xs text-gray-400 leading-relaxed">
              Mumbai's premier sports sanctuary featuring professional-grade, FIFA-approved synthetic grass soccer fields and robust, box-netted cricket pitches under spectacular floodlighting.
            </p>
          </div>

          {/* Box 2: Working Hours */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Operational Hours</h3>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2">
                <Clock className="h-3.5 w-3.5 text-green-500" />
                <span>Opened Daily: 6:00 AM - 10:00 PM</span>
              </li>
              <li className="flex items-center space-x-2">
                <Calendar className="h-3.5 w-3.5 text-green-500" />
                <span>Monday to Sunday scheduling</span>
              </li>
              <li className="flex items-center space-x-2">
                <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                <span>Rain or Shine fully covered pits</span>
              </li>
            </ul>
          </div>

          {/* Box 3: Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contact & Enquiries</h3>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2">
                <Phone className="h-3.5 w-3.5 text-green-500" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-3.5 w-3.5 text-green-500" />
                <span>bookings@sportsarena.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="h-3.5 w-3.5 text-green-500" />
                <span>Highroad Junction, West Bandra, Mumbai</span>
              </li>
            </ul>
          </div>

          {/* Box 4: Standard Price Points */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Arena Standards</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Slots are priced at a fixed <span className="text-green-400 font-mono font-semibold text-sm">₹1,000/hour</span> flat. No peak hour surge rates or booking convenience charges. Free bibs, lockers, and clean water provided for every match.
            </p>
          </div>

        </div>

        <hr className="border-gray-800 my-8" />

        <div className="flex flex-col sm:flex-row justify-between items-center text-[10px] text-gray-500">
          <p>© {new Date().getFullYear()} SS Sports Arena Ltd. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <a href="#" className="hover:text-green-500 transition">Terms of Use</a>
            <a href="#" className="hover:text-green-500 transition">Rulebook</a>
            <a href="#" className="hover:text-green-500 transition">Refund policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
