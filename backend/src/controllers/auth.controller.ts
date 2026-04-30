import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import Admin from '../models/Admin';
import HOD from '../models/HOD';
import Student from '../models/Student';
import Guide from '../models/Guide';
import { sendEmail } from '../utils/sendEmail';

const generateToken = (id: string, role: string) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '30d',
    });
};

export const login = async (req: Request, res: Response): Promise<void> => {
    const { email, password, role } = req.body;

    try {
        let user: any = null;

        if (role === 'admin') user = await Admin.findOne({ email });
        else if (role === 'hod') user = await HOD.findOne({ email });
        else if (role === 'student') user = await Student.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id as string, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createHOD = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password } = req.body;

    try {
        const hodExists = await HOD.findOne({ email });
        if (hodExists) {
            res.status(400).json({ message: 'HOD already exists' });
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const hod = await HOD.create({
            name,
            email,
            password: hashedPassword,
        });

        if (hod) {
            // Send notification email asynchronously
            const subject = 'TunaTracker Account Created';
            const body = `Hello ${name},

Your HOD account has been created successfully in TunaTracker.

Login Details:
Email: ${email}
Password: ${password}

Please change your password after your first login.`;

            // We don't await this to avoid delaying the response to the admin
            sendEmail(email, subject, body);

            res.status(201).json({
                _id: hod.id,
                name: hod.name,
                email: hod.email,
                role: hod.role,
            });
        } else {
            res.status(400).json({ message: 'Invalid HOD data' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createAdmin = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password } = req.body;

    try {
        const adminExists = await Admin.findOne({ email });
        if (adminExists) {
            res.status(400).json({ message: 'Admin already exists' });
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const admin = await Admin.create({
            name,
            email,
            password: hashedPassword,
            role: 'admin'
        });

        res.status(201).json({
            _id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role
        });

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
export const createStudent = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password } = req.body;

    try {
        const studentExists = await Student.findOne({ email });
        if (studentExists) {
            res.status(400).json({ message: 'Student already exists' });
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const student = await Student.create({
            name,
            email,
            password: hashedPassword,
            role: 'student'
        });

        if (student) {
            // Send notification email asynchronously
            const subject = 'TunaTracker Student Account Created';
            const body = `Hello ${name},

Your student account has been created successfully in TunaTracker.

Login Details:
Email: ${email}
Password: ${password}

Please change your password after your first login.`;

            // We don't await this to avoid delaying the response
            sendEmail(email, subject, body);

            res.status(201).json({
                _id: student.id,
                name: student.name,
                email: student.email,
                role: student.role
            });
        } else {
            res.status(400).json({ message: 'Invalid student data' });
        }

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};



export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    const { email, role, newPassword } = req.body;

    try {
        if (!email || !role || !newPassword) {
            res.status(400).json({ message: 'Email, role, and new password are required' });
            return;
        }


        let user: any = null;

        if (role === 'admin') user = await Admin.findOne({ email });
        else if (role === 'hod') user = await HOD.findOne({ email });
        else if (role === 'student') user = await Student.findOne({ email });

        if (!user) {
            res.status(404).json({ message: 'No account found with this email and role' });
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.password = hashedPassword;
        await user.save();

        res.json({ message: 'Password has been reset successfully. You can now login with your new password.' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};