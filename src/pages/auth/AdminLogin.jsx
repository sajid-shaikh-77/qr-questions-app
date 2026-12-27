import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { Button, Form } from '../../components/ui';
import FormAlert from '../../components/auth/FormAlert';
import { InputField } from '../../components/inputs/input-field';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import { useAuth } from '../../providers/auth-provider';
import { authService } from '../../services/auth-service';

const FormSchema = yup.object({
  email: yup.string().required().email(),
  password: yup.string().required(),
})

const AdminLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loginError, setLoginError] = useState("");
  const form = useForm({
    resolver: yupResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "all",
  });


  async function handleLogin(data) {
    setLoginError("");
    try {
      const response = await authService.login(data);
      if (response.status === 200 && response.data?.data?.accessToken) {
        login(response?.data?.data);
        navigate('/admin-panel')
      } else {
        setLoginError("We couldn't log you in. Please try again.");
      }
    } catch (error) {
      const status = error?.response?.status;
      if (!error?.response) {
        setLoginError("Could not reach the server. Check your connection and try again.");
      } else if (status === 401 || status === 404) {
        setLoginError("Email or password is incorrect.");
      } else {
        setLoginError("We couldn't log you in. Please try again.");
      }
    }
  }
  const cancel = () => {
    navigate('/')
  }
  
  return (
    <div className='max-w-4xl mx-auto p-6'>
      <section className="rounded-xl p-6 bg-white shadow max-w-md mx-auto">
        <h2 className="text-lg font-semibold text-crescent-dark">Admin Login</h2>
        <div className="mt-4">
          <Form {...form} >
            <form onSubmit={form.handleSubmit(handleLogin)}>
              <FormAlert>{loginError}</FormAlert>
              <InputField
                type="text"
                label="Email"
                placeholder="Enter Your Email"
                name="email"
                required />
              <InputField
                type="password"
                label="Password"
                placeholder="Enter Your Password"
                name="password"
                required />
              <div className="mt-4 flex justify-between gap-3">
                <Button
                  className="px-4 py-2 bg-[#064e47] text-white cursor-pointer hover:bg-[#064e47]"
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? "Logging in..." : "Login"}
                </Button>
                <Button variant='outline' className="px-4 py-2 cursor-pointer" type="button" onClick={cancel}>Cancel</Button>
              </div>
              <div className="mt-4 text-center">
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-[#064e47] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </form>
          </Form>
        </div>
      </section>
    </div>

  )
}

export default AdminLogin