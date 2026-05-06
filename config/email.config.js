require('dotenv').config();

module.exports = {
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  },
  from: 'Kapital Dairy <noreply@kapitaldairy.uz>',
  
  // Email templates
  templates: {
    welcome: {
      subject: 'Xush kelibsiz - Kapital Dairy',
      getHtml: (data) => `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Assalomu alaykum, ${data.fullname}!</h2>
          <p>Kapital Dairy tizimiga muvaffaqiyatli ro'yxatdan o'tdingiz.</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Foydalanuvchi nomi:</strong> ${data.username}</p>
            <p><strong>Rol:</strong> ${data.role}</p>
          </div>
          <p>Tizimga kirish uchun: <a href="${data.loginUrl}" style="color: #667eea;">Bu yerga bosing</a></p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
          <p style="color: #999; font-size: 12px;">Bu avtomatik xabar. Javob bermang.</p>
        </div>
      `
    },
    newUser: {
      subject: 'Sizga yangi hisob yaratildi - Kapital Dairy',
      getHtml: (data) => `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Assalomu alaykum, ${data.fullname}!</h2>
          <p>Sizga Kapital Dairy tizimida yangi hisob yaratildi.</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Foydalanuvchi nomi:</strong> ${data.username}</p>
            <p><strong>Parol:</strong> ${data.password}</p>
            <p><strong>Rol:</strong> ${data.role}</p>
          </div>
          <p style="background: #fff3cd; padding: 10px; border-left: 4px solid #ffc107;">
            <strong>⚠️ Xavfsizlik:</strong> Tizimga kirganingizdan keyin parolni o'zgartirishni tavsiya qilamiz.
          </p>
          <p>Tizimga kirish uchun: <a href="${data.loginUrl}" style="color: #667eea;">Bu yerga bosing</a></p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
          <p style="color: #999; font-size: 12px;">Bu avtomatik xabar. Javob bermang.</p>
        </div>
      `
    },
    xomAshyo: {
      subject: 'Yangi xom ashyo qabul qilindi',
      getHtml: (data) => `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Yangi xom ashyo qabul qilindi</h2>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Fermer:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${data.fermer}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Miqdor:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${data.miqdor} L</td>
            </tr>
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Yog'lilik:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${data.yoglilik}%</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Sifat:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${data.sifat}</td>
            </tr>
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Narx:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${data.narx.toLocaleString()} so'm</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Jami:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; color: #667eea;">${data.jami.toLocaleString()} so'm</td>
            </tr>
          </table>
          <p style="color: #999; font-size: 12px;">Sana: ${data.sana}</p>
        </div>
      `
    }
  }
};
