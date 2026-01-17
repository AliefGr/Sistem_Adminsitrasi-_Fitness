// // resources/js/utils/qrGenerator.ts
// import QRCode from 'qrcode';

// export const generateTestQRCode = async (cardNumber: string): Promise<string> => {
//     try {
//         // Generate QR code dengan data JSON
//         const qrData = JSON.stringify({
//             card_number: cardNumber,
//             gym: "Bandy Gym",
//             timestamp: new Date().toISOString()
//         });
        
//         const qrUrl = await QRCode.toDataURL(qrData, {
//             width: 300,
//             margin: 2,
//             color: {
//                 dark: '#000000',
//                 light: '#ffffff'
//             }
//         });
        
//         return qrUrl;
//     } catch (err) {
//         console.error('Error generating QR:', err);
//         return '';
//     }
// };

// // Komponen untuk testing
// export const TestQRGenerator = () => {
//     const [qrImage, setQrImage] = useState('');
//     const [cardNumber, setCardNumber] = useState('BG-001-2024');
    
//     const generateQR = async () => {
//         const qr = await generateTestQRCode(cardNumber);
//         setQrImage(qr);
//     };
    
//     useEffect(() => {
//         generateQR();
//     }, []);
    
//     return (
//         <div className="p-4 border rounded-lg">
//             <h3 className="font-bold mb-2">Test QR Code</h3>
//             <input
//                 type="text"
//                 value={cardNumber}
//                 onChange={(e) => setCardNumber(e.target.value)}
//                 className="border rounded px-2 py-1 mb-2"
//                 placeholder="Enter card number"
//             />
//             <button 
//                 onClick={generateQR}
//                 className="bg-blue-500 text-white px-3 py-1 rounded mb-2"
//             >
//                 Generate QR
//             </button>
//             {qrImage && (
//                 <div className="mt-2">
//                     <img src={qrImage} alt="QR Code" className="border p-2" />
//                     <p className="text-xs mt-1 text-gray-500">Scan this QR code to test</p>
//                 </div>
//             )}
//         </div>
//     );
// };