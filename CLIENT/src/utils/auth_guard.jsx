import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { isLoggedIn } from '../redux/actions/auth_actions/index.js';
import LoadingCursor from './loading_cursor.jsx';

const Auth_Guard = (Input_Comp) => {
  const WrappedAuthFunc = (props) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {
      let isMounted = true;
      dispatch(isLoggedIn())
        .then((data) => {
          if (!isMounted) return;
          if (!data?.payload?.status) {
            navigate('/auth', { replace: true });
          }
          setCheckingAuth(false);
        })
        .catch(() => {
          if (!isMounted) return;
          navigate('/auth', { replace: true });
          setCheckingAuth(false);
        });

      return () => {
        isMounted = false;
      };
    }, [dispatch, navigate]);

    if (checkingAuth) return <LoadingCursor />;
    return <Input_Comp {...props} />;
  };

  return WrappedAuthFunc;
};

export default Auth_Guard;
