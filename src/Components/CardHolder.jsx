import { useState,useRef } from 'react';
import BgCardfront from '../assets/images/BgCardfront.png';
import BgCardBack from "../assets/images/BgCardBack.png";
import BgMaindesktop from '../assets/images/BgMaindesktop.png';
import CardLogo from '../assets/images/CardLogo.svg';
import IconComplete from '../assets/images/IconComplete.svg';
import BgMainMobile from '../assets/images/BgMainMobile.png'
function CardHolder() {
    const [showThankYou, setShowThankYou] = useState(false);
    const [formData, setFormData] = useState({
        cardholderName: '',
        cardNumber: '',
        expMonth: '',
        expYear: '',
        cvc: ''
    });
    const [errors, setErrors] = useState({
        cardholderName: '',
        cardNumber: '',
        expMonth: '',
        expYear: '',
        cvc: ''
    });
// Create refs for each input
  const expMonthRef = useRef(null);
  const expYearRef = useRef(null);
  const cvcRef = useRef(null);

   // Handle input changes with auto-advance
  const handleInputChange = (e) => {
    const { id, value } = e.target;
    
    // Remove non-digits for number fields
    let processedValue = value.replace(/\D/g, '');
    
    // Auto-advance logic
    if (id === 'expMonth') {
      // Only allow 1-12 for months
      if (processedValue > 12) {
        processedValue = '12';
      }
      
      setFormData(prev => ({
        ...prev,
        expMonth: processedValue
      }));
      
      // Auto-advance to year after 2 digits
      if (processedValue.length === 2) {
        expYearRef.current?.focus();
      }
    }
    
    if (id === 'expYear') {
      setFormData(prev => ({
        ...prev,
        expYear: processedValue
      }));
      
      // Auto-advance to CVC after 2 digits
      if (processedValue.length === 2) {
        cvcRef.current?.focus();
      }
    }
    
    if (id === 'cvc') {
      // Only allow 3-4 digits
      if (processedValue.length <= 4) {
        setFormData(prev => ({
          ...prev,
          cvc: processedValue
        }));
      }
    }
  };
  // Handle backspace to go to previous field
  const handleKeyDown = (e) => {
    const { id, value } = e.target;
    
    if (e.key === 'Backspace' && value === '') {
      if (id === 'expYear') {
        expMonthRef.current?.focus();
      } else if (id === 'cvc') {
        expYearRef.current?.focus();
      }
    }
  };
    // Handle input changes
    const handleChange = (e) => {
        const { id, value } = e.target;
        
        setFormData(prev => ({
            ...prev,
            [id]: value
        }));

        setErrors(prev => ({
            ...prev,
            [id]: ''
        }));

        // Real-time validation
        if (id === 'cardNumber') {
            validateCardNumber(value);
        }
        if (id === 'cardholderName') {
            validateName(value);
        }
        if (id === 'cvc') {
            validateCVC(value);
        }
    };

    // Validate name (only letters)
    const validateName = (name) => {
        if (/\d/.test(name)) {
            setErrors(prev => ({
                ...prev,
                cardholderName: 'Name should contain only letters'
            }));
            return false;
        }

        if (!name.trim()) {
            setErrors(prev => ({
                ...prev,
                cardholderName: 'Cardholder name is required'
            }));
            return false;
        }
        
        setErrors(prev => ({
            ...prev,
            cardholderName: ''
        }));
        return true;
    };

    // Validate card number
    const validateCardNumber = (number) => {
        const cleanNumber = number.replace(/\s/g, '');

        if (!/^\d*$/.test(cleanNumber)) {
            setErrors(prev => ({
                ...prev,
                cardNumber: 'Wrong format, numbers only'
            }));
            return false;
        }
        
        if (cleanNumber.length > 0 && cleanNumber.length < 16) {
            setErrors(prev => ({
                ...prev,
                cardNumber: 'Card number must be 16 digits'
            }));
            return false;
        }
        
        setErrors(prev => ({
            ...prev,
            cardNumber: ''
        }));
        return true;
    };

    // Validate CVC
    const validateCVC = (cvc) => {
        const cleanCVC = cvc.replace(/\D/g, '');
        
        if (!cleanCVC) {
            setErrors(prev => ({
                ...prev,
                cvc: 'CVC is required'
            }));
            return false;
        }

        if (!/^\d{3}$/.test(cleanCVC)) {
            setErrors(prev => ({
                ...prev,
                cvc: 'CVC must be exactly 3 digits'
            }));
            return false;
        }
        
        setErrors(prev => ({
            ...prev,
            cvc: ''
        }));
        return true;
    };

    // Format Card Number
    const formatCardNumber = (value) => {
        const clean = value.replace(/\D/g, '');
        const formatted = clean.replace(/(.{4})/g, '$1 ').trim();
        return formatted.slice(0, 19);
    };

    // Submit handler
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate all fields
        const isNameValid = validateName(formData.cardholderName);
        const isCardValid = validateCardNumber(formData.cardNumber);
        const isCVCValid = validateCVC(formData.cvc);
        
        // Validate expiry
        let isExpiryValid = true;
        if (!formData.expMonth || !formData.expYear) {
            setErrors(prev => ({
                ...prev,
                expMonth: !formData.expMonth ? 'Month is required' : '',
                expYear: !formData.expYear ? 'Year is required' : ''
            }));
            isExpiryValid = false;
        } else {
            const month = parseInt(formData.expMonth);
            if (month < 1 || month > 12) {
                setErrors(prev => ({
                    ...prev,
                    expMonth: 'Month must be 01-12'
                }));
                isExpiryValid = false;
            }
        }

        if (!isNameValid || !isCardValid || !isCVCValid || !isExpiryValid) {
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/card', {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cardholderName: formData.cardholderName,
                    cardNumber: formData.cardNumber.replace(/\s/g, ''),
                    expMonth: formData.expMonth,
                    expYear: formData.expYear,
                    cvc: formData.cvc
                })
            });

            const data = await response.json();
            if (response.ok) {
                setShowThankYou(true);
                // Reset form
                setFormData({
                    cardholderName: '',
                    cardNumber: '',
                    expMonth: '',
                    expYear: '',
                    cvc: ''
                });
                setErrors({
                    cardholderName: '',
                    cardNumber: '',
                    expMonth: '',
                    expYear: '',
                    cvc: ''
                });
            } else {
                alert('Error: ' + data.message);
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Failed to submit. Please try again.');
        }
    };

    // Handle Continue button
    const handleContinue = () => {
        setShowThankYou(false);
        // Reset form
        setFormData({
            cardholderName: '',
            cardNumber: '',
            expMonth: '',
            expYear: '',
            cvc: ''
        });
        setErrors({
            cardholderName: '',
            cardNumber: '',
            expMonth: '',
            expYear: '',
            cvc: ''
        });
    };

    return (
        <>
            <div className="relative justify-center items-center w-auto">
                <div className='  relative gap-60 grid w-full justify-center items-center lg:w-auto md:w-auto lg:flex md:grid  '>
                
                    <img src={BgMaindesktop} alt="main desktop" className=' h-auto w-full  hidden md:hidden lg:block' />
                    <img src={BgMainMobile} alit="main mobile" className=' absolute h-full w-full block md:block lg:hidden  '/>
                    {/* Card Preview */}
                    <div className=' absolute grid left-25 right-auto md:flex lg:flex  lg:top-90 md:top-8 items-center justify-center w-full max-w-4xl mx-auto px-4 md:px-6'>
                    <div className=' relative top-15 left-10 max-w-8/12 max-auto block justify-between  items-center lg:hidden md:hidden'>
                        <div className=' relative top-23 mx-auto left-30  w-20 p-auto  md:block ml-auto'>
                                <span className="font-bold text-1xl text-white tracking-widest">
                                    {formData.cvc || '000'}
                                </span>
                            </div>
                            <img src={BgCardBack} alt="card back" className='h-auto   lg:hidden md:hidden  w-auto shadow-lg shadow-gray-700/50' />
                    
                        </div>
                        <div className='  p-auto w-auto max-auto relative right-2/12 lg:right-3/12  rounded max-w-9/12 -top-3 lg:top-auto md:top-auto  '>
                    
                            <img src={CardLogo} alt="card logo" className='shadow-medium h-auto w-auto lg:w-auto absolute mt-5 left-10 lg:left-10 '/>
                            <img src={BgCardfront} alt="card front" className='shadow-lg shadow-gray-700/50 h-auto  w-full  '/>
                        
                            <div className='  relative p-auto flex justify-center text-center bottom-30 left-1/2 transform -translate-x-1/2 '>
                                <span className='font-bold text-2xl  text-white p-5 tracking-widest md:text-1xl'>
                                    {formData.cardNumber || '0000 0000 0000 0000'}
                                </span>
                                <div className=' absolute  left-5 right-5 top-20 flex justify-between items-center '>
                                    <label className='uppercase text-1xl font-bold text-white '>
                                        {formData.cardholderName || 'Andrew Gita'}
                                    </label>
                                    <span className="font-bold text-1xl text-white">
                                        {formData.expMonth || '00'}/{formData.expYear || '00'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    
                        <div className=' absolute top-70 right-5/12  lg:right-5/12 max-auto flex justify-between items-center '>
                        <div className='absolute top-27 mx-auto left-90  w-20 p-auto hidden md:block ml-auto'>
                                <span className="font-bold text-1xl text-white tracking-widest">
                                    {formData.cvc || '000'}
                                </span>
                            </div>
                            <img src={BgCardBack} alt="card back" className='h-auto hidden  lg:block md:block  w-auto shadow-lg shadow-gray-700/50' />
                        
                        </div>
                    </div>

                    {/* Conditional Rendering: Show Thank You OR Form */}
                    {showThankYou ? (
                        // Thank You Screen
                        <div className='relative    z-50 rounded items-center lg:right-32 top-97 md:top-145  lg:top-auto lg:w-6/12 w-auto  shadow-lg p-10 bg-white'>
                            <div className='w-auto justify-center items-center text-center'>
                                <img 
                                    src={IconComplete} 
                                    alt="icon complete"  
                                    className='relative h-auto w-auto p-2 m-auto'
                                />
                                <h1 className='uppercase font-bold text-2xl p-5 '>Thank You</h1>
                                <p className='text-gray-400 font-bold mb-4 whitespace-nowrap '>
                                    We've added your card details
                                </p>
                                
                                {/* Display submitted data */}
                            </div>
                            <button
                                onClick={handleContinue}
                                className="font-bold bg-[hsl(278,68%,11%)] text-xl text-amber-50 w-full p-3 h-15 rounded cursor-pointer hover:bg-[hsl(278,93%,18%)] mt-4"
                            >
                                Continue
                            </button>
                        </div>
                    ) : (
                        // Form
                        <form onSubmit={handleSubmit} className="relative md:right-1/12 z-50 rounded items-center top-12/12  md:top-145 lg:top-auto w-auto shadow-lg p-1 md:mb-25">
                            {/* Cardholder Name */}
                        
                            <div className="grid p-5 relative">
                                <label htmlFor="cardholderName" className="uppercase font-bold">
                                    Cardholder Name
                                </label>
                                <input 
                                    id="cardholderName"
                                    type="text" 
                                    value={formData.cardholderName}
                                    placeholder="e.g. Andrew Gita" 
                                    className={`font-bold border rounded w-100 h-10 ${
                                        errors.cardholderName ? 'border-red-500' : 'border-b-gray-600'
                                    }`}
                                    onChange={handleChange}
                                    onKeyDown={(e) => {
                                        // Block number keys
                                        if (
                                            (e.key >= '0' && e.key <= '9') ||
                                            e.key === 'Numpad0' ||
                                            e.key === 'Numpad1' ||
                                            e.key === 'Numpad2' ||
                                            e.key === 'Numpad3' ||
                                            e.key === 'Numpad4' ||
                                            e.key === 'Numpad5' ||
                                            e.key === 'Numpad6' ||
                                            e.key === 'Numpad7' ||
                                            e.key === 'Numpad8' ||
                                            e.key === 'Numpad9'
                                        ) {
                                            e.preventDefault();
                                        }
                                    }}
                                />
                                {errors.cardholderName && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.cardholderName}</p>
                                )}
                            </div>

                            {/* Card Number */}
                            <div className="uppercase p-5 grid">
                                <label htmlFor="cardNumber" className="font-bold">Card Number</label>
                                <input 
                                    id="cardNumber"
                                    value={formData.cardNumber}
                                    type="text"
                                    placeholder="1234 5678 9123 0000"
                                    className={`border font-bold rounded w-100 h-10 ${
                                        errors.cardNumber ? 'border-red-500' : 'border-b-gray-600'
                                    }`}
                                    onChange={(e) => {
                                        const formatted = formatCardNumber(e.target.value);
                                        handleChange({ target: { id: 'cardNumber', value: formatted } });
                                    }}
                                />
                                {errors.cardNumber && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.cardNumber}</p>
                                )}
                            </div>

                            {/* Expiry & CVC */}
                            <div className="space-x-1 p-5 flex relative">
                                <div className="p-0">
                                    <label className="uppercase font-bold">Exp. Date (MM/YY)</label>
                                    <div className="gap-3 flex mt-1">
                                        <input 
                                            id="expMonth"
                                            ref={expMonthRef}
                                            type="text" 
                                        onKeyDown={handleKeyDown}
                                            placeholder="MM"
                                            className={`uppercase border font-bold h-10 w-15 rounded text-center ${
                                                errors.expMonth ? 'border-red-500' : 'border-b-gray-600'
                                            }`}
                                            value={formData.expMonth}
                                            maxLength="2"
                                            onChange={handleInputChange}
                                        />
                                        <input 
                                            id="expYear"
                                            ref={expYearRef}
                                            type="text" 
                                            onKeyDown={handleKeyDown}
                                            placeholder="YY"
                                            className={`uppercase border font-bold h-10 w-15 rounded text-center ${
                                                errors.expYear ? 'border-red-500' : 'border-b-gray-600'
                                            }`}
                                            value={formData.expYear}
                                            maxLength="2"
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    {(errors.expMonth || errors.expYear) && (
                                        <p className="text-red-500 text-sm mt-1">
                                            {errors.expMonth || errors.expYear || 'Expiry date is required'}
                                        </p>
                                    )}
                                </div>

                                <div className="p-1 grid relative">
                                    <label htmlFor="cvc" className="font-bold">CVC</label>
                                    <input 
                                        id="cvc"
                                        onChange={handleInputChange}
                                        ref={cvcRef}
                                        onKeyDown={handleKeyDown}
                                        type="password" 
                                        placeholder="e.g. 123"
                                        className={`font-bold border rounded w-40 h-10 ${
                                            errors.cvc ? 'border-red-500' : 'border-b-gray-600'
                                        }`}
                                        maxLength="3"
                                        value={formData.cvc}
                                        
                                    /> 
                                    {errors.cvc && (
                                        <p className="text-red-500 text-sm mt-1">{errors.cvc}</p>
                                    )}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="justify-center p-5 items-center w-auto  relative flex px-5 py-5">
                                <button 
                                    type="submit"
                                    className="text-center  justify-center font-bold bg-[hsl(278,68%,11%)] text-xl text-amber-50 w-7/12 p-3 h-15 rounded cursor-pointer hover:bg-[hsl(278,93%,18%)]"
                                >
                                    Confirm
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default CardHolder;