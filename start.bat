@echo off
echo 正在启动刺青网站服务器...
echo.
echo 请确保已经安装了Node.js
echo 如果没有安装，请访问 https://nodejs.org/ 下载安装
echo.
echo 正在安装依赖...
npm install
echo.
echo 启动服务器...
node server-simple.js
echo.
echo 服务器已启动！
echo 请在浏览器中访问: http://localhost:3000
echo 管理后台: http://localhost:3000/admin
echo.
pause
