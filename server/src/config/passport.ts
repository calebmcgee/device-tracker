import bcrypt from 'bcrypt';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import * as authService from '../services/authService';

declare global {
    namespace Express {
        interface User {
            id: number;
            username: string;
            role: string;
        }
    }
}

passport.use(
    new LocalStrategy(async (username, password, done) => {
        try {
            const user = await authService.getUserByUsername(username);
            if (!user || !(await bcrypt.compare(password, user.password_hash))) {
                return done(null, false);
            }
            return done(null, { id: user.id, username: user.username, role: user.role });
        } catch (error) {
            return done(error);
        }
    })
);

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id: number, done) => {
    try {
        const user = await authService.getUserById(id);
        done(null, user ?? false);
    } catch (error) {
        done(error);
    }
});

export default passport;
