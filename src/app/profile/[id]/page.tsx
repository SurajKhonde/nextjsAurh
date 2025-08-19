type UserProfileProps = {
    params: Promise<{
      id: string;
    }>;
  };
  
  export default async function UserProfile({ params }: UserProfileProps) {
    const { id } = await params;
    return <div>page {id}</div>;
  }
  