import { currentUser } from "@clerk/nextjs/server";
import {client} from '@/lib/prisma'


export const onAuthenticateUser = async ()=> {
  try {
    const user = await currentUser();

    if (!user) {
      return {
        ok: false,
        status: 401,
        message: "Unauthorized",
      };
    }

    const userExist= await client.user.findUnique({
        where:{
            clerkId:user.id,
        },
        include:{
            PurchasedProjects:{
                select:{
                    id:true,
                }
            }
        }
    })

    if(userExist){
        return {
            status: 200,
            user: userExist,
        }
    }

    const newUser=await client.user.create({
        data:{
            clerkId:user.id,
            email: user.emailAddresses[0].emailAddress,
            name: user.firstName + " " + user.lastName,
            profileImage:user.imageUrl,
        }
    })

    if(newUser){
        return {
            status:201, user:newUser
        }
    }

    return {status: 400}
    
  } catch (error) {
    console.error("Failed to authenticate user", error);
    return {
      ok: false,
      status: 500,
      message: "Internal server error",
    };
  }
};
