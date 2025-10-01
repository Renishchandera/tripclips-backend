// services/viewValidationService.js
const mongoose = require('mongoose'); // Add this import

class ViewValidationService {
  
  // YouTube-like view eligibility rules
  static async isViewEligible(videoId, userId, ipAddress, sessionId, userAgent) {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));
    
    // Rule 1: Check for bot-like behavior
    if (this.isSuspiciousUserAgent(userAgent)) {
      return { eligible: false, reason: 'suspicious_user_agent' };
    }
    
    // Rule 2: Check for view spam from same IP (max 50 views/24h per IP)
    const ipViewCount = await mongoose.model('VideoView').countDocuments({
      ipAddress: ipAddress,
      createdAt: { $gte: twentyFourHoursAgo },
      isValidView: true
    });
    
    if (ipViewCount >= 50) {
      return { eligible: false, reason: 'ip_view_limit_exceeded' };
    }
    
    // Rule 3: For logged-in users, check user view limits (max 100 views/24h)
    if (userId) {
      const userViewCount = await mongoose.model('VideoView').countDocuments({
        user: userId,
        createdAt: { $gte: twentyFourHoursAgo },
        isValidView: true
      });
      
      if (userViewCount >= 100) {
        return { eligible: false, reason: 'user_view_limit_exceeded' };
      }
    }
    
    // Rule 4: Check for rapid-fire views from same session (max 10 views/hour)
    const oneHourAgo = new Date(now.getTime() - (60 * 60 * 1000));
    const sessionViewCount = await mongoose.model('VideoView').countDocuments({
      $or: [
        { sessionId: sessionId },
        { ipAddress: ipAddress, userAgent: userAgent }
      ],
      video: videoId,
      createdAt: { $gte: oneHourAgo },
      isValidView: true
    });
    
    if (sessionViewCount >= 10) {
      return { eligible: false, reason: 'session_view_limit_exceeded' };
    }
    
    // Rule 5: Check if this specific video was recently viewed (min 30min gap)
    const thirtyMinutesAgo = new Date(now.getTime() - (30 * 60 * 1000));
    const recentView = await mongoose.model('VideoView').findOne({
      $or: [
        { user: userId, user: { $ne: null } },
        { sessionId: sessionId },
        { ipAddress: ipAddress, userAgent: userAgent }
      ],
      video: videoId,
      createdAt: { $gte: thirtyMinutesAgo },
      isValidView: true
    });
    
    if (recentView) {
      return { eligible: false, reason: 'recently_viewed' };
    }
    
    return { eligible: true, reason: 'view_eligible' };
  }
  
  static isSuspiciousUserAgent(userAgent) {
    if (!userAgent) return true;
    
    const suspiciousPatterns = [
      /bot/i, /crawler/i, /spider/i, /scraper/i,
      /curl/i, /wget/i, /python/i, /node/i,
      /headless/i, /phantom/i, /selenium/i
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(userAgent));
  }
  
  static generateSessionId(req) {
    // Create a session identifier using multiple factors
    const factors = [
      req.headers['user-agent'],
      req.ip,
      req.headers['accept-language'],
      req.headers['accept-encoding']
    ].join('|');
    
    return require('crypto').createHash('md5').update(factors).digest('hex');
  }
  
  static extractCountry(req) {
    // Could use geoIP service or cloudflare headers
    return req.headers['cf-ipcountry'] || 
           req.headers['x-country-code'] || 
           'unknown';
  }
  
  static detectDeviceType(userAgent) {
    if (/mobile/i.test(userAgent)) return 'mobile';
    if (/tablet/i.test(userAgent)) return 'tablet';
    return 'desktop';
  }
}

//  Export the class properly
module.exports = ViewValidationService;